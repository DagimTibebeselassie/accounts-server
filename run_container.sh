set -e
docker build -t server01 .
docker run -d -p 4000:4000 server01
