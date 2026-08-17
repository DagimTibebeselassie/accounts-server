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

	if (req.url === "/health" && req.method === "GET") {
		res.writeHead(200, {"Content-Type": "application/json"});
		res.end(JSON.stringify({"status":"ok"}));
		return;
	}

	if (req.url === "/users" && req.method === "POST") {
		let body = "";

		req.on("data", (chunk) => {
			body += chunk;
		});

		req.on("end", async () => {
			try {
				// do something
				const user = JSON.parse(body);

				if (!user.name || user.age === undefined) {
					res.writeHead(400, {"Content-Type":"application/json"});
					res.end(JSON.stringify({error:"name AND age required"}));
					return;
				}

				const response = await pool.query(
					"INSERT INTO users (name, age) VALUES ($1, $2) RETURNING *",
					[user.name, user.age]
				);

				res.writeHead(201, {"Content-Type":"application/json"});
				res.end(JSON.stringify(response.rows[0]));
				return;
			} catch (err){
				// do something
				console.log(err);

				res.writeHead(500, {"Content-Type":"application/json"});
				res.end(JSON.stringify({error:"server internal error"}))
			}
		});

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


process.on("SIGTERM", () => {
	console.log("SIGTERM recieved, shutting down...");

	server.close(async () => {
		console.log("http server closed");

		await pool.end();
		console.log("postgresql pool closed");
		process.exit(0);
	});
});
