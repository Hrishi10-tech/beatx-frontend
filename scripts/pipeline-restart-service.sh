aws ecr get-login-password --region ${AWS_REGION} | sudo docker login --username AWS --password-stdin ${ECR_REGISTRY}
sudo docker service update \
    --force \
    --replicas ${REPLICAS} \
    ${DOCKER_SERVICE}
sudo -S docker container prune -f
sudo -S docker image prune -af
