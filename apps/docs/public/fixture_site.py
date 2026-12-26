"""Saffron's fictional menu. Run with python3 fixture_site.py [--flaky]."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlsplit
import argparse
import json

names = ["Lemon Rice Bowl", "Garden Wrap", "Green Curry", "Tomato Soup",
         "Herb Salad", "Lentil Stew", "Bean Taco", "Tofu Bowl", "Miso Soup", "Garlic Bread"]
kitchens = ["Olive, Rice and Thyme", "Dill", "Pepper", "Rose", "Walnut",
            "Lime", "Plum", "Clover", "Sage", "Basil"]
dishes = [
    dict(title=name, restaurant=kitchen, location="Stewartbury, AA",
         posted_at="2021-04-08", url=f"/dishes/{name.lower().replace(' ', '-')}-{k*10+i}.html")
    for k, kitchen in enumerate(kitchens) for i, name in enumerate(names)
]


def card(row):
    return """<div class="column"><div class="card"><div class="card-content">
    <div class="media"><div class="media-content">
    <h2 class="title">{title}</h2><h3 class="restaurant">{restaurant}</h3></div></div>
    <div class="content"><p class="location">{location}</p>
    <time datetime="{posted_at}">{posted_at}</time></div>
    <footer class="card-footer"><a href="/about">Learn</a>
    <a href="{url}">Checkout</a></footer></div></div></div>""".format(**row)


app = """<main id="ResultsContainer"><p class="loading">Loading…</p></main>
<script>
fetch('/api/dishes?page=1').then(r => r.json()).then(data => {
  const root = document.querySelector('main');
  root.replaceChildren();
  for (const row of data.dishes) {
    const el = document.createElement('article');
    el.className = 'card';
    for (const [tag, name, key] of [['h2','title','title'],['h3','restaurant','restaurant'],
      ['p','location','location'],['time','','posted_at']]) {
      const field = document.createElement(tag);
      field.className = name;
      field.textContent = row[key];
      el.append(field);
    }
    root.append(el);
  }
});
</script>"""


class Menu(BaseHTTPRequestHandler):
    failed_once = set()

    def do_GET(self):
        req = urlsplit(self.path)
        path = req.path
        if path == "/app":
            return self.send_body(app)
        if path == "/about":
            return self.send_body("Practice menu. No real orders.")
        if path in ("/api/dishes", "/dishes"):
            page = parse_qs(req.query).get("page", ["1"])[0]
            if page not in {str(n) for n in range(1, 11)}:
                return self.send_error(404)
            n = int(page)
            if self.flaky and path == "/dishes" and n % 2 == 0 and n not in self.failed_once:
                self.failed_once.add(n)
                self.send_response(429)
                self.send_header("Retry-After", "1")
                self.end_headers()
                return
            rows = dishes[(n-1)*10:n*10]
            link = f"{path}?page={n+1}" if n < 10 else None
            if path == "/api/dishes":
                return self.send_body(json.dumps(dict(dishes=rows, next=link)), "application/json")
            more = f'<a rel="next" href="{link}">Next</a>' if link else ""
            return self.listing(rows, more)
        if path == "/":
            return self.listing(dishes, "")
        for row in dishes:
            if row["url"] == path:
                return self.send_body(card(row))
        self.send_error(404)

    def listing(self, rows, more):
        self.send_body('<div id="ResultsContainer">' + "".join(map(card, rows)) + "</div>" + more)

    def send_body(self, body, mime="text/html"):
        data = body.encode()
        self.send_response(200)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--flaky", action="store_true")
    Menu.flaky = parser.parse_args().flaky
    with HTTPServer(("127.0.0.1", 8765), Menu) as server:
        print("Open http://127.0.0.1:8765/ · Stop with Ctrl+C")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
