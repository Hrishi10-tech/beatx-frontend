#! /bin/bash
l=$(ifconfig | sed -En 's/127.0.0.1//;s/.*inet (addr:)?(([0-9]*\.){3}[0-9]*).*/\2/p')
docker rm -f ibeat-monitor-fe || true
docker run --name ibeat-monitor-fe --network=host --env-file .env.local -p 3060:3060 -d ibeat-monitor-fe
