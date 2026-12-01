# PHP backend

`api/menu.php` serves `data/menu.json`. `api/order.php` accepts a JSON order, validates item IDs and quantities against the server-side menu, calculates totals on the server, and writes a timestamped JSON receipt into `data/orders/`.
