// Package mcpserver exposes the practice results read-only as an MCP
// server (Streamable HTTP, path /mcp), so an assistant can tell how a child
// is doing. Like the other AM apps it is unauthenticated: only expose the
// port on the home network.
package mcpserver

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"

	"github.com/modelcontextprotocol/go-sdk/mcp"

	"github.com/ArjanM83/school-spark/internal/app"
	"github.com/ArjanM83/school-spark/internal/game"
	"github.com/ArjanM83/school-spark/internal/store"
)

const instructions = "Read-only view of School Spark, the practice game for primary school children. " +
	"Players have a name and a school year (groep). Exercises are keyed ('tafels' = multiplication tables; " +
	"item 'AxT' means A times the table of T, e.g. '3x7' = 3 x 7). Mastery levels per item: nieuw (never asked), " +
	"lastig (mostly wrong lately), oefenen (some mistakes or slow), goed (right lately), super (right and fast); recent_ms of an item is the median time of its latest 5 right answers, as on the parent's time map. " +
	"Modes: reis = Regenboogreis (15 right answers), jacht = Sterrenjacht (one minute), lastig = Lastige sommen (10 sums of the chosen tables that are not yet fast and sure, worst first; a sum that stands out comes at most 3 times, the rest is filled with the slowest sums), " +
	"doolhof = Doolhof (a maze: every step to a new place costs a sum, about 15 to 25 sums; the round's settings hold its level, and get_progress shows in mazes how many were finished; its answers are practice only: they have no time (avg_ms 0) and do not count for the mastery and recent_ms of an item), " +
	"heks = Heksenbos, elf = Elfendorp and eenhoorn = Eenhoornvallei (the three story lines: a story about a witch, " +
	"Christmas elves or unicorns in five chapters with 16 right answers; the round's settings name the story, " +
	"and get_progress shows per story how often it was finished), " +
	"diploma = Tafeldiploma of one table (20 sums, no time limit), sneldiploma = the same with a time limit per sum, " +
	"toets4 and toets5 = the big tests (60 sums). After two failed sneldiploma attempts in a row a child first practises " +
	"that table in a game (practise_left right answers to go). A child may start a test once it has the sneldiploma of every " +
	"table of that test; get_progress shows the diplomas per table and whether a test is still locked. " +
	"The tables of 6, 7, 8 and 9 stay closed for a child until it passed toets4 (locked_tables in get_progress: table and the test that opens it). " +
	"A finished round earns 0 to 3 stars; a perfect round (three stars, no mistakes and on average at most 3 seconds per sum, " +
	"or 20 right answers without a mistake in a Sterrenjacht) earns a fourth one, the superster (stars = 4)."

func result(v any) (*mcp.CallToolResult, any, error) {
	data, err := json.Marshal(v)
	if err != nil {
		return nil, nil, err
	}
	return &mcp.CallToolResult{Content: []mcp.Content{&mcp.TextContent{Text: string(data)}}}, nil, nil
}

func fail(format string, args ...any) (*mcp.CallToolResult, any, error) {
	return result(map[string]string{"error": fmt.Sprintf(format, args...)})
}

type playerRef struct {
	PlayerID int64  `json:"player_id,omitempty" jsonschema:"player id; give this or name"`
	Name     string `json:"name,omitempty" jsonschema:"player name (case-insensitive); give this or player_id"`
	Exercise string `json:"exercise,omitempty" jsonschema:"exercise key, default 'tafels'"`
}

type scoreboardIn struct {
	Exercise string `json:"exercise,omitempty" jsonschema:"exercise key, default 'tafels'"`
}

func resolve(st *store.Store, in playerRef) (store.Player, error) {
	if in.PlayerID != 0 {
		return st.GetPlayer(in.PlayerID)
	}
	if in.Name != "" {
		return st.FindPlayer(in.Name)
	}
	return store.Player{}, errors.New("give player_id or name")
}

// Handler returns the MCP endpoint.
func Handler(st *store.Store) http.Handler {
	s := mcp.NewServer(&mcp.Implementation{Name: app.Title, Version: app.Version}, &mcp.ServerOptions{Instructions: instructions})

	mcp.AddTool(s, &mcp.Tool{Name: "list_players", Description: "List the players with their school year (groep), total stars, unlocked unicorns and number of rounds played."},
		func(ctx context.Context, r *mcp.CallToolRequest, _ struct{}) (*mcp.CallToolResult, any, error) {
			ps, err := st.ListPlayers()
			if err != nil {
				return nil, nil, err
			}
			return result(ps)
		})

	mcp.AddTool(s, &mcp.Tool{Name: "get_progress", Description: "Progress of one player for an exercise: mastery per item, the items that are still tricky (worst first), answers per day for the last 14 practice days, best score per mode and the last 10 rounds."},
		func(ctx context.Context, r *mcp.CallToolRequest, in playerRef) (*mcp.CallToolResult, any, error) {
			p, err := resolve(st, in)
			if errors.Is(err, store.ErrNotFound) {
				return fail("player not found")
			}
			if err != nil {
				return fail("%v", err)
			}
			ex := in.Exercise
			if ex == "" {
				ex = "tafels"
			}
			if _, ok := game.Exercises[ex]; !ok {
				return fail("unknown exercise %q", ex)
			}
			prog, err := st.Progress(p.ID, ex)
			if err != nil {
				return nil, nil, err
			}
			return result(prog)
		})

	mcp.AddTool(s, &mcp.Tool{Name: "get_scoreboard", Description: "The scoreboard of an exercise: top 10 rounds per mode over all players, and per player the stars, unicorns, answers and practice days."},
		func(ctx context.Context, r *mcp.CallToolRequest, in scoreboardIn) (*mcp.CallToolResult, any, error) {
			ex := in.Exercise
			if ex == "" {
				ex = "tafels"
			}
			modes := map[string][]store.Round{}
			for mode := range game.Modes {
				rounds, err := st.Rounds(0, ex, mode, "score", 10)
				if err != nil {
					return nil, nil, err
				}
				modes[mode] = rounds
			}
			totals, err := st.Totals(ex)
			if err != nil {
				return nil, nil, err
			}
			return result(map[string]any{"modes": modes, "players": totals})
		})

	return mcp.NewStreamableHTTPHandler(func(*http.Request) *mcp.Server { return s }, &mcp.StreamableHTTPOptions{Stateless: true, JSONResponse: true})
}
