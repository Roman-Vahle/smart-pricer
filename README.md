
# Smart Pricer

Smart Pricer is a full-stack price tracking and comparison application designed to help users compare product prices across retailers, track historical price changes, and manage products they are interested in purchasing.

This project was developed independently to strengthen my skills in full-stack software engineering, REST API development, relational database design, authentication, automated testing, and development infrastructure.

**Project Status:** In Active Development

---

## Features

### Product Browsing and Price Comparison

- Browse products stored in the application database.
- Search products by name and filter by category.
- View individual product details.
- Compare prices across multiple retailers.
- Identify the lowest available stored price.

### User Authentication

- User registration and login.
- JWT-based authentication.
- Password hashing using BCrypt.
- Protected API endpoints.
- User-specific resource ownership checks.

### Price History

- Store historical product prices.
- Record price changes over time.
- Retrieve historical pricing data through REST APIs.

### Wishlists

- Create and manage user-specific wishlists through REST APIs.
- Add and remove products.
- Prevent duplicate wishlist items.
- Wishlist frontend integration is currently in development.

### Price Alerts

- Create product-specific target price alerts.
- Identify retailers offering prices at or below a user's target price.
- Retrieve and delete user-specific alerts.
- Frontend integration is planned.

---

## Technology Stack

| Category | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router, CSS |
| Backend | Java 21, Spring Boot, Spring Data JPA |
| Database | PostgreSQL 18 |
| Security | Spring Security, JWT, BCrypt |
| Testing | JUnit, Mockito, ESLint |
| Build Tools | Maven, npm |
| Infrastructure | Docker, Docker Compose |
| Version Control | Git, GitHub |
| Development Tools | IntelliJ IDEA, PowerShell |

---

## System Architecture

Smart Pricer follows a layered architecture that separates frontend presentation, backend request handling, application logic, and data persistence.

```mermaid
flowchart TD
    A["React + TypeScript Frontend"]
    B["Spring Boot REST Controllers"]
    C["Service Layer"]
    D["Spring Data JPA Repositories"]
    E[("PostgreSQL Database")]
    F["Spring Security / JWT"]

    A <-->|"HTTP / JSON"| B
    F -.->|"Authentication and Authorization"| B
    B <--> C
    C <--> D
    D <--> E
```

### Backend Architecture

- **Controllers:** Handle HTTP requests and responses.
- **Services:** Implement business logic and validation.
- **Repositories:** Manage database access through Spring Data JPA.
- **Entities:** Represent application data and relational database relationships.
- **DTOs:** Transfer structured data between the backend and frontend.
- **Security:** Manages authentication, authorization, and protected resources.
- **Exception Handling:** Provides centralized API error handling.

---

## Database Design

The application uses PostgreSQL with relational entities representing users, products, retailers, historical prices, wishlists, and price alerts.

```mermaid
erDiagram
    PRODUCT ||--o{ PRODUCT_STORE : listed_at
    STORE ||--o{ PRODUCT_STORE : offers
    PRODUCT_STORE ||--o{ PRICE_HISTORY : records
    USER ||--o{ WISHLIST : owns
    WISHLIST ||--o{ WISHLIST_ITEM : contains
    PRODUCT ||--o{ WISHLIST_ITEM : saved_as
    USER ||--o{ PRICE_ALERT : creates
    PRODUCT ||--o{ PRICE_ALERT : monitors
```

The database design supports multiple retailers per product, historical pricing records, and user-specific resources.

---

## Project Structure

```text
smart-pricer/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
├── .env.example
├── .gitignore
├── compose.yaml
├── dev.ps1
├── test.ps1
└── README.md
```

---

## Getting Started

### Prerequisites

- Java Development Kit (JDK) 21
- Node.js and npm (use Node.js 24 LTS)
- Docker Desktop with Docker Compose
- Git
- PowerShell (for Windows automation scripts)

### 1. Clone the Repository

```bash
git clone https://github.com/Roman-Vahle/smart-pricer.git
cd smart-pricer
```

### 2. Configure Environment Variables

Create a local `.env` file using `.env.example` as a template.

On Windows:

```powershell
Copy-Item .env.example .env
```

Configure the following variables:

| Variable | Description |
| --- | --- |
| DB_NAME | PostgreSQL database name |
| DB_USERNAME | PostgreSQL username |
| DB_PASSWORD | Local database password |
| DB_PORT | PostgreSQL host port |
| JWT_SECRET | Base64-encoded JWT signing secret |

Generate a secure JWT secret using PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
[Convert]::ToBase64String($bytes)
```

Copy the generated value into `JWT_SECRET` and provide a local database password.

The `.env` file is excluded from version control to prevent credential exposure. Keep environment variable values unquoted and avoid inline comments.

### 3. Install Frontend Dependencies

```bash
cd frontend
npm ci
cd ..
```

### 4. Start the Application

Ensure Docker Desktop is running.

On Windows, execute the development startup script from the repository root:

```powershell
.\dev.ps1
```

The script starts PostgreSQL, waits for the database to become healthy, and launches the backend and frontend in separate terminals.

| Service | Local Address |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8080 |
| PostgreSQL | localhost:5433 |

### Alternative Manual Startup

Start PostgreSQL from the repository root:

```bash
docker compose up -d --wait
```

Start the backend in a separate terminal:

```bash
cd backend
./mvnw spring-boot:run
```

On Windows, use:

```powershell
.\mvnw.cmd spring-boot:run
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

### Stop the Application

Stop the frontend and backend processes using `Ctrl+C`, then run the following from the repository root:

```bash
docker compose down
```

Database information is preserved using a persistent Docker volume.

**Note:** A newly initialized database does not contain sample products or existing user accounts.

---

## Testing and Code Quality

The backend includes automated unit tests and an application context test. Frontend checks include TypeScript compilation, production builds, and ESLint validation.

### Run All Checks

From the repository root on Windows:

```powershell
.\test.ps1
```

The script performs the following:

1. Starts the PostgreSQL database.
2. Runs backend automated tests.
3. Compiles and builds the frontend.
4. Runs frontend ESLint checks.

### Backend Testing

```bash
cd backend
./mvnw test
```

On Windows:

```powershell
.\mvnw.cmd test
```

### Frontend Build and Lint

```bash
cd frontend
npm run build
npm run lint
```

### Latest Verified Results

| Check | Result |
| --- | --- |
| Backend automated tests | 13 passed |
| Test failures | 0 |
| Test errors | 0 |
| Frontend production build | Passed |
| Frontend ESLint | Passed |

The application context test currently requires a running PostgreSQL development database.

---

## Security

Smart Pricer incorporates the following security practices:

- JWT-based authentication.
- BCrypt password hashing.
- User-specific resource ownership validation.
- Protected API endpoints using Spring Security.
- Environment-based credential management.
- Git exclusion rules for sensitive configuration files.
- Local database access restricted to the host machine.

---

## Development Roadmap

### Backend

- [x] Relational database design
- [x] Product management
- [x] Store management
- [x] Product and store price relationships
- [x] Historical price tracking
- [x] Wishlist management API
- [x] Target price alert API
- [x] JWT authentication
- [x] Resource ownership validation
- [ ] Expand automated test coverage

### Frontend

- [x] Application layout and navigation
- [x] Product browsing
- [x] Product search and category filtering
- [x] Product details and store price comparison
- [x] Login and registration interfaces
- [x] Authentication context
- [ ] Wishlist API integration
- [ ] Price history visualization
- [ ] Price alert interfaces
- [ ] Complete settings page
- [ ] Final usability and functional testing

### Development Infrastructure

- [x] Docker Compose database configuration
- [x] Centralized environment configuration
- [x] Automated development startup script
- [x] Automated project testing script
- [ ] Reproducible sample data
- [ ] Isolated integration testing environment
- [ ] GitHub Actions CI/CD pipeline
- [ ] Application deployment

---

## Project Objectives

Smart Pricer serves as a practical application of software engineering concepts, including:

- Object-oriented programming
- RESTful API design
- Layered software architecture
- Relational database modeling
- Authentication and authorization
- Frontend and backend integration
- Automated software testing
- Development environment automation
- Professional Git workflows

---

## Author

**Roman Vahle**

Software Engineering Student  
Kennesaw State University  
Expected Graduation: Spring 2027

[GitHub](https://github.com/Roman-Vahle) | [LinkedIn](https://www.linkedin.com/in/roman-vahle-1511833a8/)
