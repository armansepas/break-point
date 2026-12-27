package dispatch

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRace(t *testing.T) {
	b := NewBoard("42", "43")
	start := make(chan struct{})
	type outcome struct {
		who string
		err error
	}
	results := make(chan outcome, 2)
	for _, id := range []string{"A", "B"} {
		go func(who string) {
			<-start
			results <- outcome{who, b.Claim(context.Background(), "42", who)}
		}(id)
	}
	close(start)
	win, lose := <-results, <-results
	if win.err != nil {
		win, lose = lose, win
	}
	if win.err != nil || !errors.Is(lose.err, ErrTaken) {
		t.Fatal(win, lose)
	}
	if err := b.Claim(context.Background(), "42", win.who); err != nil {
		t.Fatal(err)
	}
	if !errors.Is(b.Claim(context.Background(), "43", win.who), ErrBusy) {
		t.Fatal("double booking")
	}
	if err := b.Claim(context.Background(), "43", lose.who); err != nil {
		t.Fatal(err)
	}
}
func TestHTTP(t *testing.T) {
	b := NewBoard("42")
	for _, tc := range []struct {
		who, order string
		status     int
	}{
		{"", "42", 401}, {"A", "99", 404}, {"A", "42", 204}, {"A", "42", 204}, {"B", "42", 409},
	} {
		req := httptest.NewRequest("POST", "/orders/"+tc.order+"/claim", nil)
		w := httptest.NewRecorder()
		Handler(b, func(*http.Request) string { return tc.who }).ServeHTTP(w, req)
		if w.Code != tc.status {
			t.Fatalf("%v got %d", tc, w.Code)
		}
	}
}
func TestCancellation(t *testing.T) {
	b := NewBoard("42")
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	if !errors.Is(b.Claim(ctx, "42", "A"), context.Canceled) {
		t.Fatal("ignored cancellation")
	}
	if err := b.Claim(context.Background(), "42", "B"); err != nil {
		t.Fatal(err)
	}
}
