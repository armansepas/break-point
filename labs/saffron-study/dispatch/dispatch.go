// Package dispatch demonstrates one in-memory assignment authority.
// Callers must authenticate couriers before passing their identity here.
package dispatch

import (
	"context"
	"errors"
	"net/http"
	"sync"
)

var ErrTaken = errors.New("another courier holds this order")
var ErrBusy = errors.New("courier already holds an order")
var ErrUnknown = errors.New("unknown order")

type Board struct {
	mu     sync.Mutex
	owner  map[string]string
	active map[string]string
}

func NewBoard(ids ...string) *Board {
	b := &Board{owner: make(map[string]string), active: make(map[string]string)}
	for _, id := range ids {
		b.owner[id] = ""
	}
	return b
}

func (b *Board) Claim(ctx context.Context, order, courier string) error {
	if courier == "" {
		return errors.New("missing identity")
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	if err := ctx.Err(); err != nil {
		return err
	}
	current, ok := b.owner[order]
	if !ok {
		return ErrUnknown
	}
	if current == courier {
		return nil
	}
	if current != "" {
		return ErrTaken
	}
	if _, busy := b.active[courier]; busy {
		return ErrBusy
	}
	b.owner[order] = courier
	b.active[courier] = order
	return nil
}

// Handler takes an identity lookup so the test can supply a fixed caller.
func Handler(b *Board, identity func(*http.Request) string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /orders/{id}/claim", func(w http.ResponseWriter, r *http.Request) {
		courier := identity(r)
		if courier == "" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		err := b.Claim(r.Context(), r.PathValue("id"), courier)
		switch {
		case err == nil:
			w.WriteHeader(http.StatusNoContent)
		case errors.Is(err, ErrUnknown):
			w.WriteHeader(http.StatusNotFound)
		case errors.Is(err, ErrTaken), errors.Is(err, ErrBusy):
			w.WriteHeader(http.StatusConflict)
		default:
			w.WriteHeader(http.StatusServiceUnavailable)
		}
	})
	return mux
}
