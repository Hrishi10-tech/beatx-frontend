aws ecr get-login-password --region ${AWS_REGION} | sudo docker login --username AWS --password-stdin ${ECR_REGISTRY}
sudo docker pull ${ECR_IMAGE_URI}
if sudo docker service inspect ${DOCKER_SERVICE} &>/dev/null; then
  echo "Updating existing service."
  sudo docker service update \
    --force \
    --replicas ${REPLICAS} \
    ${DOCKER_SERVICE}
else
  echo "Creating new service."
  sudo docker service create \
    --name ${DOCKER_SERVICE} \
    --replicas ${REPLICAS} \
    --network ${DOCKER_NETWORK} \
    --publish published=${DOCKER_PUBLISHED_PORT},target=${DOCKER_TARGET_PORT} \
    ${ECR_IMAGE_URI}
fi
sudo -S docker container prune -f
sudo -S docker image prune -af
