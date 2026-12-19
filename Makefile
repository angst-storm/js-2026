.PHONY: certs build run push clean start install backend frontend db db-down up down users ollama ollama-down llm rag rag-index

DOCKER_USERNAME ?= angstorm
IMAGE_NAME = js-2025-kiprin
IMAGE_TAG ?= $($(IMAGE_TAG),latest)
LOCAL_HTTP_PORT = 80
LOCAL_HTTPS_PORT = 443
GITHUB_USERNAME = angst-storm
GITHUB_REPO = js-2026
OLLAMA_MODEL ?= qwen2.5:1.5b
OLLAMA_EMBED_MODEL ?= nomic-embed-text

certs:
	mkdir -p certs
	openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
		-keyout certs/selfsigned.key \
		-out certs/selfsigned.crt \
		-subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
	@echo "Сертификаты успешно сгенерированы в папке certs/"

build:
	docker build -t $(IMAGE_NAME):$(IMAGE_TAG) .
	@echo "Образ $(IMAGE_NAME):$(IMAGE_TAG) успешно собран"

run:
	docker run -d -p $(LOCAL_HTTP_PORT):80 -p $(LOCAL_HTTPS_PORT):443 --name $(IMAGE_NAME)-container $(IMAGE_NAME):$(IMAGE_TAG)
	@echo "Контейнер запущен. Откройте https://localhost:$(LOCAL_HTTPS_PORT)"

stop:
	docker stop $(IMAGE_NAME)-container || true
	docker rm $(IMAGE_NAME)-container || true
	@echo "Контейнер остановлен и удален"

push:
	docker tag $(IMAGE_NAME):${IMAGE_TAG} $(DOCKER_USERNAME)/$(IMAGE_NAME):${IMAGE_TAG}
	docker push $(DOCKER_USERNAME)/$(IMAGE_NAME):${IMAGE_TAG}
	@echo "Образ $(IMAGE_NAME):${IMAGE_TAG} успешно запушен в Docker Hub"

login:
	docker login -u $(DOCKER_USERNAME)
	@echo "Вы успешно авторизованы в Docker Hub"

memo:
	@echo "адрес: e.d.saichik@urfu.ru"
	@echo "заголовок: JavaScript Лабораторная работа Разработка системы управления пользователями Киприн Сергей РИМ-250950"
	@echo "тело:"
# 	@echo "Ссылка на реестр образов: $(DOCKER_USERNAME)/$(IMAGE_NAME):$(IMAGE_TAG)"
	@echo "Ссылка на репозиторий GitHub: https://github.com/$(GITHUB_USERNAME)/$(GITHUB_REPO)"
	@echo "Отчет приложен к письму."
	@echo ""
	@echo "С уважением,"
	@echo "студент Киприн Сергей РИМ-250950."

start:
	npm start

install:
	npm i --prefix app/backend
	npm i --prefix app/frontend

up:
	docker compose -f deploy/docker-compose.yml up -d --build

down:
	docker compose -f deploy/docker-compose.yml down

db:
	docker compose -f deploy/docker-compose.yml up -d postgres pgadmin

db-down:
	docker compose -f deploy/docker-compose.yml down

backend:
	npm start --prefix app/backend

frontend:
	npm run dev --prefix app/frontend

ollama:
	@which ollama > /dev/null || brew install ollama
	brew services start ollama
	ollama pull $(OLLAMA_MODEL)
	ollama pull $(OLLAMA_EMBED_MODEL)
	@echo "Ollama запущен нативно на хосте (http://localhost:11434), чтобы использовать GPU/Metal"

ollama-down:
	brew services stop ollama

llm:
	npm run llm

rag-index:
	npm run rag -- --reindex $(ARGS)

rag:
	npm run rag:ask -- $(ARGS)
