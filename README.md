# 🛡️ BankGuard — Banking Transaction Management & Fraud Prevention System

![C#](https://img.shields.io/badge/C%23-Backend-512BD4)
![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-Web_API-512BD4)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![SQL Server](https://img.shields.io/badge/SQL_Server-Database-CC2927)
![JWT](https://img.shields.io/badge/JWT-Authentication-orange)

## 📌 Project Overview

BankGuard is a full-stack banking simulation application designed to manage bank accounts, process financial transactions, detect suspicious banking activity and provide role-based access to banking operations.

The application integrates a RESTful ASP.NET Core Web API with a React frontend and SQL Server database.

The primary objective is to demonstrate secure backend development, transaction consistency, rule-based fraud detection, authentication, authorization and full-stack application architecture.

## 🚀 Key Features

### Customer Portal

- Customer registration and login
- Savings and Current account creation
- Account balance monitoring
- Money withdrawal
- Fund transfers
- Transaction history
- Transaction receipts
- Automatic session expiration handling

### Admin Portal

- Banking analytics dashboard
- Account management
- Deposit money into customer accounts
- Freeze and unfreeze bank accounts
- Monitor banking transactions
- Investigate suspicious activity
- Confirm or dismiss fraud alerts
- Maintain fraud investigation notes

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| Backend | C#, ASP.NET Core Web API |
| Database | Microsoft SQL Server |
| ORM | Entity Framework Core |
| Authentication | JWT Bearer Authentication |
| Authorization | Role-Based Access Control |
| API Communication | Axios |
| Data Visualization | Recharts |
| API Testing | Postman |
| Version Control | Git and GitHub |
| Development Tools | Visual Studio, VS Code |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios HTTP Client]
    B --> C[ASP.NET Core Web API]
    C --> D[Authentication and Authorization]
    D --> E[API Controllers]
    E --> F[Service Layer]
    F --> G[Fraud Detection Service]
    F --> H[Entity Framework Core]
    G --> H
    H --> I[(SQL Server Database)]
```

The application follows a layered architecture that separates user interface, API controllers, business logic and database operations.

## 🔐 Security Features

- JWT-based authentication
- Role-based authorization for administrators and customers
- Password hashing using ASP.NET Core PasswordHasher
- Resource ownership validation
- Protection against unauthorized account access
- Login rate limiting
- Token expiration validation
- Automatic frontend logout
- Centralized exception handling
- Environment-based configuration
- EF Core optimistic concurrency control

## 🚨 Fraud Detection Engine

BankGuard implements a rule-based fraud detection service that evaluates outgoing transactions before processing them.

| Fraud Rule | Condition | Risk Score |
|---|---|---|
| Large transaction | Single outgoing transaction above ₹50,000 | 80 |
| Rapid transactions | Five successful outgoing transactions within the previous minute | 70 |
| Daily transaction limit | Cumulative daily outgoing amount exceeds ₹1,00,000 | 90 |

When suspicious activity is detected:

1. The transaction is blocked.
2. Account balances remain unchanged.
3. A fraud alert is stored in the database.
4. A risk score and reason are assigned.
5. An administrator can investigate the alert.

These rules use demonstration thresholds and are not intended to represent production banking fraud policies.

## 🔄 Transaction Processing

```mermaid
flowchart TD
    A[Transaction Request] --> B[Authentication]
    B --> C[Account Ownership Validation]
    C --> D[Account and Balance Validation]
    D --> E[Fraud Detection]
    E --> F{Suspicious Activity?}
    F -->|Yes| G[Create Fraud Alert]
    G --> H[Reject Transaction]
    F -->|No| I[Update Account Balances]
    I --> J[Create Transaction Records]
    J --> K[Save Database Changes]
    K --> L[Return Transaction Receipt]
```

## 🗄️ Database Design

The application uses five primary entities:

- Customer
- Account
- Transaction
- FraudAlert
- User

```mermaid
erDiagram
    CUSTOMER ||--o{ ACCOUNT : owns
    CUSTOMER o|--o| USER : linked_to
    ACCOUNT ||--o{ TRANSACTION : records
    ACCOUNT ||--o{ FRAUDALERT : generates
```

### Database Consistency

- Primary and foreign key relationships
- Unique account numbers
- Decimal monetary values
- Transaction history records
- EF Core database migrations
- Optimistic concurrency using SQL Server RowVersion
- Atomic fund transfer persistence

Successful fund transfers create matching debit and credit transaction records.

## 📡 REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register customer |
| POST | /api/auth/login | Authenticate user |
| GET | /api/auth/profile | Get authenticated user profile |

### Accounts

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/account | Get all accounts |
| GET | /api/account/{id} | Get account details |
| GET | /api/account/myaccounts | Get customer accounts |
| POST | /api/account | Create account |
| POST | /api/account/{id}/deposit | Deposit money |
| POST | /api/account/{id}/withdraw | Withdraw money |
| POST | /api/account/transfer | Transfer funds |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/transaction | Get all transactions |
| GET | /api/transaction/{id} | Get transaction details |
| GET | /api/transaction/account/{id} | Get account transactions |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/dashboard | Banking analytics |
| PUT | /api/admin/account/{id}/freeze | Freeze account |
| PUT | /api/admin/account/{id}/unfreeze | Unfreeze account |

### Fraud Alerts

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/fraudalert | Get all fraud alerts |
| GET | /api/fraudalert/pending | Get pending alerts |
| GET | /api/fraudalert/{id} | Get alert details |
| PUT | /api/fraudalert/{id}/review | Review fraud alert |

## 📂 Project Structure

```text
BankGuard/
│
├── Bankguard.API/
│   ├── Controllers/
│   ├── Models/
│   ├── DTOs/
│   ├── Data/
│   ├── Services/
│   ├── Middleware/
│   ├── Migrations/
│   ├── Program.cs
│   └── appsettings.json
│
├── bankguard-client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Local Installation

### Prerequisites

- .NET 10 SDK
- Node.js and npm
- SQL Server LocalDB
- Git
- Entity Framework Core CLI tools

### Backend Setup

Navigate to the backend directory:

```bash
cd Bankguard.API
dotnet restore
```

Configure the SQL Server connection string in the application configuration.

Configure local development secrets:

```bash
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "<secure-random-signing-key>"
dotnet user-secrets set "Admin:Username" "admin"
dotnet user-secrets set "Admin:Password" "<strong-admin-password>"
```

Use a cryptographically generated signing key of sufficient length for the configured JWT signing algorithm.

Apply database migrations:

```bash
dotnet ef database update
```

Start the backend:

```bash
dotnet run --launch-profile https
```

### Frontend Setup

Navigate to the frontend directory:

```bash
cd bankguard-client
npm ci
```

Create a `.env.development` file:

```env
VITE_API_URL=https://localhost:7162/api
```

Start the application:

```bash
npm run dev
```

Open the frontend at:

```text
http://localhost:5173
```

## 🧪 Testing

Manual functional and security testing was performed using Postman and the React frontend.

Testing scenarios included:

- Valid and invalid login credentials
- Missing, modified and expired JWT tokens
- Unauthorized administrator access
- Account ownership validation
- Login rate limiting
- Deposit and withdrawal validation
- Fund transfer validation
- Large transaction fraud detection
- Rapid transaction fraud detection
- Daily transaction limit detection
- Fraud alert review
- Concurrent withdrawal scenarios
- Transfer balance consistency
- SQL Server database verification

## 📸 Application Screenshots

Application screenshots will be added to demonstrate:

- Login and registration
- Customer dashboard
- Admin dashboard
- Account management
- Fund transfer
- Fraud alert management
- Transaction history

## 🎯 Concepts Demonstrated

- Object-Oriented Programming
- RESTful API Development
- Dependency Injection
- Service Layer Architecture
- Entity Framework Core
- LINQ
- JWT Authentication
- Role-Based Authorization
- Middleware
- Exception Handling
- Database Transactions
- ACID Properties
- Optimistic Concurrency
- React Hooks
- Context API
- Axios Interceptors
- Protected Routes

## 🔮 Future Enhancements

- Refresh token authentication
- Multi-factor authentication
- Email transaction notifications
- Machine learning-based fraud detection
- Automated unit and integration tests
- Docker containerization
- CI/CD pipeline
- Cloud deployment
- Enhanced audit logging

## 👨‍💻 Project Purpose

BankGuard was developed as a hands-on full-stack portfolio project to demonstrate practical software engineering, secure API development and banking transaction management concepts.

## ⚠️ Disclaimer

This application is an educational banking simulation. It does not process real money and is not intended for production financial use.