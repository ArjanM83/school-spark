package store

import (
	"path/filepath"
	"testing"
	"time"
)

func TestSessions(t *testing.T) {
	path := filepath.Join(t.TempDir(), "Database", "AM_DB.db")
	st, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	p, err := st.CreatePlayer(PlayerInput{Name: "Ouder", Role: RoleParent, Pin: "1234"})
	if err != nil {
		t.Fatal(err)
	}
	a, err := st.NewSession(p.ID)
	if err != nil {
		t.Fatal(err)
	}
	b, _ := st.NewSession(p.ID)
	if id, ok := st.SessionPlayer(a); !ok || id != p.ID {
		t.Fatalf("session a: %d %v", id, ok)
	}
	if _, ok := st.SessionPlayer("nonsense"); ok {
		t.Fatal("unknown token accepted")
	}

	// A session survives a restart.
	st.Close()
	if st, err = Open(path); err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	if _, ok := st.SessionPlayer(b); !ok {
		t.Fatal("session lost on restart")
	}

	// A new pin ends the other sessions; locking ends one.
	if err := st.EndOtherSessions(p.ID, a); err != nil {
		t.Fatal(err)
	}
	if _, ok := st.SessionPlayer(b); ok {
		t.Fatal("other session still open after a new pin")
	}
	if err := st.EndSession(a); err != nil {
		t.Fatal(err)
	}
	if _, ok := st.SessionPlayer(a); ok {
		t.Fatal("locked session still open")
	}

	// A session that was not used for SessionIdle has ended.
	c, _ := st.NewSession(p.ID)
	st.db.Exec(`UPDATE sessions SET used = ?`, time.Now().Add(-SessionIdle-time.Hour).Unix())
	if _, ok := st.SessionPlayer(c); ok {
		t.Fatal("idle session still open")
	}
}
