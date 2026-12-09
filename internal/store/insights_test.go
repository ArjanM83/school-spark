package store

import "testing"

func TestMonday(t *testing.T) {
	for day, want := range map[string]string{
		"2026-12-07": "2026-12-07", // a Monday
		"2026-12-09": "2026-12-07",
		"2026-12-13": "2026-12-07", // Sunday ends the week
		"2027-01-01": "2026-12-28",
	} {
		if got := monday(day); got != want {
			t.Errorf("monday(%s) = %s, want %s", day, got, want)
		}
	}
}
