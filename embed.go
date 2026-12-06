// Package ambasisschool embeds the built React frontend in the binary.
package ambasisschool

import (
	"embed"
	"io/fs"
)

//go:embed all:frontend/dist
var dist embed.FS

// Frontend returns the built frontend (frontend/dist).
func Frontend() fs.FS {
	sub, err := fs.Sub(dist, "frontend/dist")
	if err != nil {
		panic(err)
	}
	return sub
}
