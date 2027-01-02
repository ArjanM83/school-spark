package store

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"time"
)

// ---- pin sessions -------------------------------------------------------------
//
// The right pin of a profile gives a token. The device keeps it (localStorage)
// and sends it with every request, so the profile stays open on that device:
// also on the start page, after closing the app and after a restart of the
// server. The database holds only a hash of the token. A session ends when
// it was not used for SessionIdle, when the profile locks it again on that
// device (EndSession), or when the pin is changed (every other session of
// that profile ends then).
//
// A profile can also ask for its pin every time (Player.PinAlways), for a
// device that is shared. The GUI then keeps the token in memory only and ends
// the session when the profile is left; what is left behind by a page that
// was simply closed ends after SessionShort.

// SessionIdle is how long a session lasts without being used.
const SessionIdle = 365 * 24 * time.Hour

// SessionShort is the same for a profile that asks for its pin every time.
const SessionShort = 12 * time.Hour

// touchEvery limits the writes that keep a session alive.
const touchEvery = time.Hour

func tokenHash(token string) string {
	h := sha256.Sum256([]byte(token))
	return hex.EncodeToString(h[:])
}

// NewSession starts a session for a player and returns its token.
func (s *Store) NewSession(playerID int64) (string, error) {
	b := make([]byte, 24)
	rand.Read(b)
	token := hex.EncodeToString(b)
	t := time.Now().Unix()
	if _, err := s.db.Exec(`DELETE FROM sessions WHERE used < ?`, time.Now().Add(-SessionIdle).Unix()); err != nil {
		return "", err
	}
	if _, err := s.db.Exec(`INSERT INTO sessions (token, player_id, created, used) VALUES (?, ?, ?, ?)`,
		tokenHash(token), playerID, t, t); err != nil {
		return "", err
	}
	return token, nil
}

// SessionPlayer returns the player of a token when its session is still
// valid: used within SessionIdle and the player still exists with a pin.
func (s *Store) SessionPlayer(token string) (int64, bool) {
	if token == "" {
		return 0, false
	}
	h := tokenHash(token)
	var id, used int64
	var always bool
	err := s.db.QueryRow(`SELECT s.player_id, s.used, p.pin_always FROM sessions s JOIN players p ON p.id = s.player_id
		WHERE s.token = ? AND p.deleted = 0 AND p.pin <> ''`, h).Scan(&id, &used, &always)
	if err != nil {
		return 0, false
	}
	idle := SessionIdle
	if always {
		idle = SessionShort
	}
	now := time.Now()
	if now.Sub(time.Unix(used, 0)) > idle {
		return 0, false
	}
	if now.Sub(time.Unix(used, 0)) > touchEvery {
		s.db.Exec(`UPDATE sessions SET used = ? WHERE token = ?`, now.Unix(), h)
	}
	return id, true
}

// EndSession ends the session of a token (lock the profile on this device).
func (s *Store) EndSession(token string) error {
	_, err := s.db.Exec(`DELETE FROM sessions WHERE token = ?`, tokenHash(token))
	return err
}

// EndOtherSessions ends every session of a player except the one of keep.
func (s *Store) EndOtherSessions(playerID int64, keep string) error {
	_, err := s.db.Exec(`DELETE FROM sessions WHERE player_id = ? AND token <> ?`, playerID, tokenHash(keep))
	return err
}

// SetPinAlways sets whether a profile asks for its pin every time. The
// caller ends the sessions that are open when it is turned on.
func (s *Store) SetPinAlways(playerID int64, on bool) error {
	_, err := s.db.Exec(`UPDATE players SET pin_always = ? WHERE id = ?`, on, playerID)
	return err
}
