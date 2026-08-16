require("dotenv").config();
const http = require("http");
const { Pool } = require("pg");

const PORT = 4000;

const pool = new Pool({
	host: process.env.DB_HOST,
	port: 5432,
	database: "accounts",
	user: "postgres",
	password: process.env.DB_PASSWORD
});

const server = http.createServer(async (req, res) => {
	if (req.url === "/users" && req.method === "GET") {
		const response = await pool.query("SELECT * FROM users");

		res.writeHead(200, {"Content-Type": "application/json"});
		res.end(JSON.stringify(response.rows));
		return;
	}

	if (req.url === "/url" && req.method === "GET") {
		res.writeHead(200, {"Content-Type": "application/json"});
		res.end(JSON.stringify({"status":"ok"}));
		return;
	}

	res.writeHead(404, {"Content-Type": "application/json"});
	res.end(JSON.stringify({"status": "not found"}));
});

pool.query("SELECT current_database()").then((response) => {
	console.log("Database is working at", response);
}).catch((err) => {
	console.log(err)
});

server.listen(PORT, () => {
	console.log(`Server is listening on port ${PORT}`);
});
