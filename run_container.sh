docker build -t server01 .
docker run --env-file .env -d -p 4000:4000 server01
