// Package gdrive talks to the Google Drive v3 REST API with the service
// account from settings/backup.json (same file format as the other AM apps).
// Only the backup folder is used: list, create, update and delete files.
package gdrive

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/textproto"
	"net/url"
	"os"
	"strings"

	"golang.org/x/oauth2/jwt"

	"github.com/ArjanM83/am-basisschool/internal/app"
)

const (
	api      = "https://www.googleapis.com/drive/v3/files"
	upload   = "https://www.googleapis.com/upload/drive/v3/files"
	tokenURL = "https://oauth2.googleapis.com/token"
)

// ErrNotConfigured means settings/backup.json is missing or incomplete.
var ErrNotConfigured = errors.New("no Google Drive backup configured (settings/backup.json)")

// Client is a Drive client bound to the configured backup folder.
type Client struct {
	http     *http.Client
	FolderID string
}

// File is a file in the backup folder.
type File struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

type config struct {
	BackupFolderID  string  `json:"backup_folder_id"`
	ClientEmail     string  `json:"client_email"`
	PrivateKey      string  `json:"private_key"`
	PrivateKeyID    string  `json:"private_key_id"`
	DelegationEmail *string `json:"delegation_email"`
}

// New builds a client from settings/backup.json.
func New(ctx context.Context) (*Client, error) {
	raw, err := os.ReadFile(app.Path("settings", "backup.json"))
	if errors.Is(err, os.ErrNotExist) {
		return nil, ErrNotConfigured
	}
	if err != nil {
		return nil, err
	}
	var c config
	if err := json.Unmarshal(raw, &c); err != nil {
		return nil, fmt.Errorf("settings/backup.json: %w", err)
	}
	if c.ClientEmail == "" || c.PrivateKey == "" || c.BackupFolderID == "" {
		return nil, ErrNotConfigured
	}
	// The other AM apps store the key on one line with "123456789" in place
	// of every newline.
	key := strings.ReplaceAll(c.PrivateKey, "123456789", "\n")
	key = strings.ReplaceAll(key, `\n`, "\n")
	cfg := &jwt.Config{
		Email:        c.ClientEmail,
		PrivateKey:   []byte(key),
		PrivateKeyID: c.PrivateKeyID,
		Scopes:       []string{"https://www.googleapis.com/auth/drive"},
		TokenURL:     tokenURL,
	}
	if c.DelegationEmail != nil {
		cfg.Subject = strings.TrimSpace(*c.DelegationEmail)
	}
	return &Client{http: cfg.Client(ctx), FolderID: c.BackupFolderID}, nil
}

func check(resp *http.Response, err error) (*http.Response, error) {
	if err != nil {
		return nil, err
	}
	if resp.StatusCode >= 300 {
		body, _ := io.ReadAll(io.LimitReader(resp.Body, 2000))
		resp.Body.Close()
		return nil, fmt.Errorf("HTTP %d: %s", resp.StatusCode, strings.TrimSpace(string(body)))
	}
	return resp, nil
}

// List returns the files in the backup folder.
func (c *Client) List() ([]File, error) {
	var all []File
	page := ""
	for {
		v := url.Values{
			"q":        {fmt.Sprintf("'%s' in parents and trashed=false", strings.ReplaceAll(c.FolderID, "'", ""))},
			"fields":   {"nextPageToken,files(id,name)"},
			"pageSize": {"1000"},
		}
		if page != "" {
			v.Set("pageToken", page)
		}
		resp, err := check(c.http.Get(api + "?" + v.Encode()))
		if err != nil {
			return nil, err
		}
		var out struct {
			NextPageToken string `json:"nextPageToken"`
			Files         []File `json:"files"`
		}
		err = json.NewDecoder(resp.Body).Decode(&out)
		resp.Body.Close()
		if err != nil {
			return nil, err
		}
		all = append(all, out.Files...)
		if out.NextPageToken == "" {
			return all, nil
		}
		page = out.NextPageToken
	}
}

// Put stores data as name in the backup folder: it replaces the content of
// an existing file with that name (keeping its id), or creates the file.
func (c *Client) Put(name string, data []byte) error {
	files, err := c.List()
	if err != nil {
		return err
	}
	for _, f := range files {
		if f.Name == name {
			req, _ := http.NewRequest("PATCH", upload+"/"+url.PathEscape(f.ID)+"?uploadType=media&fields=id", bytes.NewReader(data))
			req.Header.Set("Content-Type", "application/zip")
			resp, err := check(c.http.Do(req))
			if err != nil {
				return err
			}
			resp.Body.Close()
			return nil
		}
	}
	meta, _ := json.Marshal(map[string]any{"name": name, "parents": []string{c.FolderID}})
	var body bytes.Buffer
	mw := multipart.NewWriter(&body)
	h := textproto.MIMEHeader{}
	h.Set("Content-Type", "application/json; charset=UTF-8")
	p, _ := mw.CreatePart(h)
	p.Write(meta)
	h = textproto.MIMEHeader{}
	h.Set("Content-Type", "application/zip")
	p, _ = mw.CreatePart(h)
	p.Write(data)
	mw.Close()
	req, _ := http.NewRequest("POST", upload+"?uploadType=multipart&fields=id", &body)
	req.Header.Set("Content-Type", "multipart/related; boundary="+mw.Boundary())
	resp, err := check(c.http.Do(req))
	if err != nil {
		return err
	}
	resp.Body.Close()
	return nil
}

// Delete removes a file by id.
func (c *Client) Delete(id string) error {
	req, _ := http.NewRequest("DELETE", api+"/"+url.PathEscape(id), nil)
	resp, err := check(c.http.Do(req))
	if err != nil {
		return err
	}
	resp.Body.Close()
	return nil
}
