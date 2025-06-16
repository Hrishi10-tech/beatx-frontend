#! /bin/bash
l=$(ifconfig | sed -En 's/127.0.0.1//;s/.*inet (addr:)?(([0-9]*\.){3}[0-9]*).*/\2/p')
docker rm -f ibeat-frontend || true
docker run --name ibeat-frontend --env-file .env.local -p 3060:3060 -d ibeat-frontend
