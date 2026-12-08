
# Wiremit Transfer Service

A REST API for managing USD transfers to customers' saved recipients. The service validates transfer requests, calculates transaction fees, records transfers in PostgreSQL, and supports transfer retrieval and cancellation.

## 1. Project Overview

Wiremit Transfer Service is a backend engineering practical project built with Node.js, Express and PostgreSQL.

It demonstrates:

- Relational database design and SQL queries
- Input validation and business-rule enforcement
- REST API development
- Automated unit and integration testing
- Docker containerisation
- Continuous Integration using GitHub Actions

## 2. Business Rules

| Rule | Requirement |
|---|---|
| Currency | USD |
| Minimum transfer | $10.00 |
| Maximum transfer | $1,000.00 |
| Transfer fee | 3% of the transfer amount |
| Minimum fee | $2.00 |
| Customer payment | Transfer amount + fee |
| Initial status | PENDING |
| Allowed statuses | PENDING, PAID, FAILED, CANCELLED |

The fee is calculated as the greater of 3% of the transfer amount or $2.00.

Examples:

| Transfer amount | Fee | Total |
|---:|---:|---:|
| $10.00 | $2.00 | $12.00 |
| $50.00 | $2.00 | $52.00 |
| $66.67 | $2.00 | $68.67 |
| $100.00 | $3.00 | $103.00 |
| $1,000.00 | $30.00 | $1,030.00 |

A recipient must belong to the customer making the transfer. New transfers are saved with the `PENDING` status.

## 3. Technology Stack

- **Runtime:** Node.js 22
- **API framework:** Express 5
- **Database:** PostgreSQL 17
- **Database client:** node-postgres (`pg`)
- **Testing:** Node.js built-in test runner and Supertest
- **Containers:** Docker and Docker Compose
- **Continuous Integration:** GitHub Actions


### Engineering Focus

My primary focus for this practical was **Backend Engineering**, supported by Database Engineering and DevOps.

I chose this focus because I wanted to demonstrate my ability to build a reliable backend service that handles transfer-related business rules, validates requests, manages data correctly and exposes functionality through a REST API.

My work focused on three areas:

- **Backend Engineering:** Implementing REST API endpoints, validating transfer requests, enforcing recipient ownership, calculating transaction fees and handling transfer cancellation.
- **Database Engineering:** Designing the PostgreSQL schema, establishing relationships and constraints, inserting sample data and writing SQL reporting queries.
- **DevOps:** Containerising the application with Docker, configuring Docker Compose and setting up GitHub Actions to run automated tests.

I prioritised functionality, data integrity and automated testing over building a frontend because the core transfer service was the main requirement of the practical.

This allowed me to concentrate on delivering a working, testable and reproducible backend solution while establishing a foundation for future improvements.


## 4. Project Structure

```text

wiremit-transfer-service/
|-- .github/
|   `-- workflows/
|       `-- ci.yml
|-- database/
|   |-- queries.sql
|   |-- schema.sql
|   `-- seed.sql
|-- src/
|   |-- config/
|   |   `-- database.js
|   |-- routes/
|   |   |-- customers.js
|   |   |-- health.js
|   |   `-- transfers.js
|   |-- services/
|   |   `-- fee-calculator.js
|   |-- app.js
|   `-- server.js
|-- tests/
|   |-- api.test.js
|   `-- fee-calculator.test.js
|-- .env.example
|-- .gitignore
|-- Dockerfile
|-- docker-compose.yml
|-- package.json
`-- package-lock.json

```

## 5. Prerequisites

To run the complete application using Docker, install:

- Git
- Docker Desktop (Windows or macOS), or Docker Engine and Docker Compose (Linux)
- An internet connection for the initial image downloads

To run the application and tests directly on your computer without Docker, also install Node.js 22 or later and PostgreSQL 17.

### Windows

1. Install Git.
2. Install [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/).
3. Use the WSL 2 backend where supported.
4. Start Docker Desktop and wait until its engine is running.
5. Open PowerShell.

Docker's [WSL 2 setup guide](https://docs.docker.com/desktop/features/wsl/) provides additional instructions.

### macOS

1. Install Git.
2. Download [Docker Desktop for Mac](https://docs.docker.com/desktop/setup/install/mac-install/).
3. Select the installer that matches your Mac's processor: Apple silicon or Intel.
4. Open Docker Desktop and wait until its engine is running.
5. Open Terminal.

### Linux

1. Install Git using your distribution's package manager.
2. Install Docker Engine using the official [Docker Engine installation guide](https://docs.docker.com/engine/install/).
3. Install the Docker Compose plugin using the [Compose installation guide](https://docs.docker.com/compose/install/linux/).
4. Start the Docker service if it is not already running.
5. Open a terminal.

Verify the installation:

```bash
docker --version
docker compose version
```

If your Linux user does not have permission to access Docker, use `sudo` with Docker commands or follow Docker's official [post-installation guidance](https://docs.docker.com/engine/install/linux-postinstall/).

### Ubuntu

The following commands install Docker Engine and the Compose plugin using Docker's official APT repository.

First, install the required packages and add Docker's official signing key:

```bash
sudo apt-get update
sudo apt-get install ca-certificates curl

sudo install -m 0755 -d /etc/apt/keyrings

sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  -o /etc/apt/keyrings/docker.asc

sudo chmod a+r /etc/apt/keyrings/docker.asc
```

Add the Docker repository:

```bash
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
```

Install Docker Engine, its command-line tools and the Compose plugin:

```bash
sudo apt-get update

sudo apt-get install docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin
```

Start Docker and verify the installation:

```bash
sudo systemctl enable --now docker
sudo docker run hello-world

docker --version
docker compose version
```

If your user requires elevated permissions, prefix Docker commands with `sudo` unless you have configured Docker's user permissions.

## 6. Clone the Repository

Clone the project:

```bash
git clone https://github.com/Takuemse/wiremit-transfer-service.git
```

Enter the project directory:

```bash
cd wiremit-transfer-service
```

## 7. Environment Configuration

The application uses environment variables for database connection settings.

Create a local environment file by copying the example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
notepad .env
```

**macOS, Linux and Ubuntu:**

```bash
cp .env.example .env
```

Open `.env` in a text editor and replace the example `DB_PASSWORD` value with a password for your local development database.

The example configuration is:

```env
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=wiremit
DB_USER=wiremit_user
DB_PASSWORD=replace_with_a_local_password
```

Do not commit `.env` or share its password. The `.env` file is excluded from Git through `.gitignore`.

Docker Compose uses the configured database password for both the PostgreSQL container and the API connection. Inside the Docker network, the API connects to the database service using its internal hostname and port.

## 8. Run the Application with Docker

From the project root, run:

```bash
docker compose up --build -d
```

This command:

1. Builds the API image using the Dockerfile.
2. Starts the PostgreSQL database.
3. Waits for the database health check to pass.
4. Starts the API service.
5. Creates the database schema and loads sample data when PostgreSQL initializes a new data volume.

Check the running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs api
```

View database logs:

```bash
docker compose logs database
```

The API is available at:

```text
http://localhost:3000
```

The PostgreSQL database is exposed on host port `5433`. The API communicates with PostgreSQL internally on port `5432`.

### Verify the API

Open this address in a browser:

```text
http://localhost:3000/health
```

A successful response is:

```json
{
  "status": "ok"
}
```

The health endpoint checks database connectivity. If the database is unavailable, it returns HTTP `503`.

### Stop the Application

```bash
docker compose down
```

This stops and removes the containers but preserves the database volume and its data.

**Important:** Do not use `docker compose down -v` unless you intentionally want to delete the local database volume and its stored data.

## 9. API Documentation

All endpoints use JSON where a request body is required.

### Health Check

**GET** `/health`

Checks whether the API can communicate with PostgreSQL.

Successful response: `200 OK`

```json
{
  "status": "ok"
}
```

Database unavailable: `503 Service Unavailable`.

### Create a Transfer

**POST** `/transfers`

Creates a new transfer with the initial status `PENDING`.

Example request:

```json
{
  "customerId": 1,
  "recipientId": 1,
  "amount": 100
}
```

Successful response: `201 Created`.

The API calculates the fee and total before saving the transfer.

Validation includes:

- The customer must exist.
- The recipient must exist and belong to that customer.
- The amount must be between $10 and $1,000.
- The amount must have no more than two decimal places.

Invalid requests return `400 Bad Request` with an explanatory error message.

### Retrieve a Transfer

**GET** `/transfers/{id}`

Retrieves a transfer using its ID.

Example:

```text
GET /transfers/1
```

Possible responses:

- `200 OK` — transfer found.
- `400 Bad Request` — invalid transfer ID.
- `404 Not Found` — transfer does not exist.

### Cancel a Transfer

**PATCH** `/transfers/{id}/cancel`

Cancels a transfer only when its current status is `PENDING`.

Example:

```text
PATCH /transfers/1/cancel
```

Possible responses:

- `200 OK` — transfer successfully cancelled.
- `400 Bad Request` — invalid transfer ID.
- `404 Not Found` — transfer does not exist.
- `409 Conflict` — transfer is not in the `PENDING` status.

### Retrieve Customer Transfers

**GET** `/customers/{id}/transfers`

Retrieves a customer's transfers, newest first.

Example:

```text
GET /customers/1/transfers
```

Filter by status using the optional query parameter:

```text
GET /customers/1/transfers?status=PAID
```

Allowed status filters are:

- `PENDING`
- `PAID`
- `FAILED`
- `CANCELLED`

## 10. Database Documentation

The database contains three main tables:

| Table | Purpose |
|---|---|
| `customers` | Stores customer records |
| `recipients` | Stores saved recipients belonging to customers |
| `transfers` | Stores transfer amounts, fees, totals and statuses |

### Database Files

- `database/schema.sql` — creates the tables, relationships, constraints and indexes.
- `database/seed.sql` — inserts sample customers, recipients and transfers.
- `database/queries.sql` — contains the three required reporting queries.

The database enforces relationships and important business constraints, including recipient ownership, valid transfer amounts and permitted transfer statuses.

### Run the Reporting Queries

With the database container running, copy the query file into the container:

```bash
docker cp database/queries.sql wiremit-database:/tmp/queries.sql
```

Execute the queries:

```bash
docker exec -it wiremit-database psql -U wiremit_user -d wiremit -f /tmp/queries.sql
```

The reporting queries demonstrate:

1. Pending transfers older than one hour, including customer and recipient names.
2. Total transfer amounts and fees per customer for the current month, ordered by transfer amount.
3. Customers who have never sent a transfer.

## 11. Automated Testing

The project uses Node.js's built-in test runner and Supertest.

Run the complete test suite:

```bash
npm test
```

The tests cover:

- Fee calculation and minimum fee rules.
- Invalid transfer amounts.
- Recipient ownership validation.
- Successful transfer creation.
- Transfer retrieval.
- Transfer cancellation.
- Customer transfer listing and status filtering.
- API health checks.

The API integration tests require a reachable PostgreSQL database with the schema and sample data loaded.

When running the application locally without Docker, install dependencies first:

```bash
npm ci
```

Then configure `.env` to connect to your local PostgreSQL database and run:

```bash
npm test
```

## 12. Continuous Integration

GitHub Actions runs the automated tests when code is pushed to the repository or a pull request is opened.

Workflow file:

```text
.github/workflows/ci.yml
```

The workflow:

1. Checks out the repository.
2. Sets up Node.js 22.
3. Starts a temporary PostgreSQL service.
4. Installs dependencies.
5. Creates the database schema.
6. Loads sample data.
7. Runs the automated tests.

The CI database is temporary and separate from a developer's local database.

## 13. Known Scope and Limitations

This project is a backend transfer-management practical, not a production payment platform.

- Transfers are recorded with a `PENDING` status.
- The API does not integrate with a real payment provider.
- The API does not implement customer authentication or authorization.
- The API does not execute or settle actual money transfers.
- The `PAID` and `FAILED` statuses are represented in the database and sample data; this project does not implement payment processing.

These features would require additional security, payment-provider integration, operational controls and testing before production use.

## 14. Future Improvements

Potential improvements include:

- Authentication and role-based authorization.
- Integration with a payment provider.
- More comprehensive audit logging.
- API rate limiting and additional security controls.
- Database migration management.
- API documentation using OpenAPI/Swagger.
- More automated tests for edge cases and failure scenarios.

## 15. Repository

GitHub: https://github.com/Takuemse/wiremit-transfer-service
