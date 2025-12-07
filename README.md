# Personal Expense Tracker

## Project Description

A cross-platform expense tracking application that helps users record their income and expenses, categorize transactions, analyze spending patterns, and generate spending reports.

---

## Technology Stack

### Server
- **Language:** Java 17
- **Framework:** Spring Boot 3.2.0
- **Build Tool:** Gradle 8.5
- **Database:** PostgreSQL 15
- **ORM:** Hibernate/JPA
- **API Documentation:** SpringDoc OpenAPI (Swagger UI)

### Client
- **Language:** JavaScript/TypeScript (ES6+)
- **Framework:** React 19
- **Build Tool:** Vite
- **UI Library:** Tailwind CSS
- **HTTP Client:** Axios
- **Routing:** React Router
- **Icons:** React Icons
- **Platform:** Web

### Development Environment
- **Primary:** Arch Linux
- **Database:** PostgreSQL 15

---

## Server Application

### Architecture

Three-layer architecture:

1. **Persistence Layer** - JPA/Hibernate entities and repositories
2. **Business Layer** - Service classes with business logic and transactions
3. **Presentation Layer** - REST API controllers

### Domain Model

The application manages personal finances with user accounts, spending tags, financial transactions, and money sources for tracking transaction origins.

#### Entities

1. **User** - Represents a user account with authentication credentials and profile information
2. **Tag** - User-owned spending/income tags (e.g., "Groceries", "Salary", "Entertainment") for categorizing transactions
3. **Transaction** - Financial transactions (expenses or income) associated with a money source and multiple tags
4. **Source** - Money sources (e.g., "Bank Debit Card", "Credit Card", "Cash") used to track the origin of transactions

#### Entity Relationships

- **User** – **Transaction**: 1:N
- **User** – **Source**: 1:N
- **User** – **Tag**: 1:N (user owns tags)
- **Source** – **Transaction**: 1:N
- **Transaction** – **Tag**: M:N (transactions can have multiple tags via `transaction_tags` junction table)
- **User** – **Tag**: M:N (users can favorite tags via `user_favorite_tags` junction table)

**Entity-Relationship Diagram:**

![er_diagram](er_diagram.jpg)

### Database Schema

**Key Tables:**

- `users` - User accounts (id, username, email, password_hash, created_at)
- `tags` - User-owned spending tags (id, user_id, name, type [EXPENSE/INCOME], color, icon, created_at)
- `transactions` - Financial transactions (id, user_id, source_id, amount, title, description, date, type)
- `sources` - Money sources (id, user_id, name, icon, color, created_at)
- `transaction_tags` - M:N junction table (transaction_id, tag_id) for multi-tag support
- `user_favorite_tags` - M:N junction table (user_id, tag_id, added_at) for favorite tags

### Complex Query

**Monthly Tag Spending Report by Source:**

JPQL query calculating total spending per tag and source for a user within a date range (handles multi-tag transactions):

```sql
SELECT t.name, s.name, SUM(tr.amount), COUNT(tr.id)
FROM transactions tr 
JOIN transaction_tags tt ON tr.id = tt.transaction_id
JOIN tags t ON tt.tag_id = t.id
JOIN sources s ON tr.source_id = s.id
WHERE tr.user_id = ? AND tr.date BETWEEN ? AND ? AND tr.type = 'EXPENSE'
GROUP BY t.id, t.name, s.id, s.name
HAVING SUM(tr.amount) > 0
ORDER BY SUM(tr.amount) DESC
```

### REST API Endpoints

#### User Operations
- `GET /api/admin/users` - Get all users (admin)
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user profile
- `DELETE /api/users/{id}` - Delete user account

#### Tag Operations
- `GET /api/users/{userId}/tags` - Get all tags for a user
- `GET /api/users/{userId}/tags/{id}` - Get tag by ID
- `POST /api/users/{userId}/tags` - Create new tag
- `PUT /api/users/{userId}/tags/{id}` - Update tag
- `DELETE /api/users/{userId}/tags/{id}` - Delete tag
- `GET /api/users/{userId}/tags?type=EXPENSE` - Filter by type

#### Transaction Operations
- `GET /api/transactions` - Get all transactions for authenticated user
- `GET /api/transactions/{id}` - Get transaction by ID
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/{id}` - Update transaction
- `DELETE /api/transactions/{id}` - Delete transaction
- `GET /api/transactions?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Filter by date range
- `GET /api/transactions?tagIds={id1,id2}` - Filter by tags (supports multiple tags)

#### Source Operations
- `GET /api/sources` - Get all money sources for authenticated user
- `GET /api/sources/{id}` - Get source by ID
- `POST /api/sources` - Create new money source
- `PUT /api/sources/{id}` - Update source
- `DELETE /api/sources/{id}` - Delete source

#### Favorite Tags (M:N Association)
- `POST /api/users/{userId}/favorites/{tagId}` - Add tag to favorites
- `DELETE /api/users/{userId}/favorites/{tagId}` - Remove tag from favorites
- `GET /api/users/{userId}/favorites` - Get user's favorite tags

#### Tag Templates
- `GET /api/tag-templates` - Get all tag templates (suggestions for new users)
- `GET /api/tag-templates?type=EXPENSE` - Get templates filtered by type

#### Reports & Statistics
- `GET /api/reports/monthly-spending?userId={id}&month=YYYY-MM` - Monthly spending report by tag and source
- `GET /api/reports/spending-by-source?userId={id}&month=YYYY-MM` - Spending breakdown by money source
- `GET /api/statistics/spending-trends?userId={id}&months=6` - Spending trends by source

**API Documentation:** Available at `/swagger-ui.html`

### How to Use the REST API

#### Authentication

The API uses **Bearer token authentication**. Most endpoints require authentication (except user registration and login).

**1. Register a new user:**
```http
POST http://localhost:8080/api/users
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**2. Login to get authentication token:**
```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**3. Use the token for authenticated requests:**
Include the token in the `Authorization` header:
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### API Usage Examples

**Example 1: Create a Tag**
```http
POST http://localhost:8080/api/users/1/tags
Authorization: Bearer <your-token>
Content-Type: application/json

{
  "name": "Groceries",
  "type": "EXPENSE",
  "color": "#FF5733",
  "icon": "shopping-cart"
}
```

**Example 2: Create a Money Source**
```http
POST http://localhost:8080/api/sources
Authorization: Bearer <your-token>
Content-Type: application/json

{
  "name": "Bank Debit Card",
  "icon": "credit-card",
  "color": "#3498DB"
}
```

**Example 3: Create a Transaction**
```http
POST http://localhost:8080/api/transactions
Authorization: Bearer <your-token>
Content-Type: application/json

{
  "sourceId": 1,
  "tagIds": [1, 2],
  "amount": 45.50,
  "title": "Weekly Groceries",
  "description": "Supermarket shopping",
  "date": "2024-01-15",
  "type": "EXPENSE"
}
```

**Example 4: Get Transactions with Filters**
```http
GET http://localhost:8080/api/transactions?startDate=2024-01-01&endDate=2024-01-31&tagIds=1,2
Authorization: Bearer <your-token>
```

**Example 5: Add Tag to Favorites (M:N Association)**
```http
POST http://localhost:8080/api/users/1/favorites/5
Authorization: Bearer <your-token>
```

**Example 6: Get Monthly Spending Report**
```http
GET http://localhost:8080/api/reports/monthly-spending?userId=1&month=2024-01
Authorization: Bearer <your-token>
```

#### IntelliJ HTTP File

You can use IntelliJ IDEA's built-in HTTP client. An example file `api-examples.http` is included in the repository root:

```http
### Variables
@baseUrl = http://localhost:8080/api
@token = your-token-here

### Register User
POST {{baseUrl}}/users
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}

### Login
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123"
}

### Get User Profile (requires auth)
GET {{baseUrl}}/users/1
Authorization: Bearer {{token}}

### Get All Tags
GET {{baseUrl}}/users/1/tags
Authorization: Bearer {{token}}

### Create Tag
POST {{baseUrl}}/users/1/tags
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "name": "Entertainment",
  "type": "EXPENSE",
  "color": "#9B59B6",
  "icon": "film"
}

### Get All Sources
GET {{baseUrl}}/sources
Authorization: Bearer {{token}}

### Create Source
POST {{baseUrl}}/sources
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "name": "Cash",
  "icon": "money",
  "color": "#27AE60"
}

### Get All Transactions
GET {{baseUrl}}/transactions
Authorization: Bearer {{token}}

### Create Transaction
POST {{baseUrl}}/transactions
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "sourceId": 1,
  "tagIds": [1],
  "amount": 25.99,
  "title": "Movie Ticket",
  "description": "Cinema",
  "date": "2024-01-15",
  "type": "EXPENSE"
}

### Add Tag to Favorites (M:N)
POST {{baseUrl}}/users/1/favorites/1
Authorization: Bearer {{token}}

### Get Favorite Tags
GET {{baseUrl}}/users/1/favorites
Authorization: Bearer {{token}}

### Get Monthly Spending Report
GET {{baseUrl}}/reports/monthly-spending?userId=1&month=2024-01
Authorization: Bearer {{token}}
```

**Note:** The `api-examples.http` file in the repository root contains all these examples and can be used directly with IntelliJ IDEA or VS Code REST Client extension.

#### Postman Collection

For Postman users, import the following collection structure:

1. **Collection Variables:**
   - `baseUrl`: `http://localhost:8080/api`
   - `token`: (set after login)

2. **Request Examples:**
   - `POST /api/users` - Register
   - `POST /api/auth/login` - Login (save token to collection variable)
   - `GET /api/users/{id}` - Get user
   - `GET /api/users/{userId}/tags` - Get tags
   - `POST /api/users/{userId}/tags` - Create tag
   - `GET /api/sources` - Get sources
   - `POST /api/sources` - Create source
   - `GET /api/transactions` - Get transactions
   - `POST /api/transactions` - Create transaction
   - `POST /api/users/{userId}/favorites/{tagId}` - Add favorite
   - `GET /api/reports/monthly-spending` - Get report

**Note:** Set the `Authorization` header to `Bearer {{token}}` for all authenticated requests.

### Testing

**Unit Tests** - Business layer logic
- Location: `src/test/java/cz/cvut/fit/expensetracker/service`
- Tests: UserService, TagService, TransactionService, SourceService

**Integration Tests** - Persistence layer
- Location: `src/test/java/cz/cvut/fit/expensetracker/repository`
- Tests: Repository CRUD operations, complex JPQL queries, source-transaction associations
- Uses: @DataJpaTest with H2 in-memory database

**API Tests** - REST controllers
- Location: `src/test/java/cz/cvut/fit/expensetracker/controller`
- Tests: REST endpoints, HTTP status codes, request/response validation
- Uses: @WebMvcTest and MockMvc

**Running Tests:**
```bash
./gradlew test
```

### Running the Server

#### Prerequisites
- Java 17 or higher
- PostgreSQL 15 running on `localhost:5432`

#### Database Setup
```sql
CREATE DATABASE expense_tracker;
CREATE USER expense_user WITH PASSWORD 'expense_password';
GRANT ALL PRIVILEGES ON DATABASE expense_tracker TO expense_user;
```

#### Configuration
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/expense_tracker
spring.datasource.username=expense_user
spring.datasource.password=expense_password
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

#### Build and Run
```bash
./gradlew build
./gradlew bootRun
```

Server starts on `http://localhost:8080`

#### Docker Deployment (Recommended)

**Using Docker Compose (Easiest):**

1. **Optional: Configure Environment Variables**
   
   For production or custom configuration, you can set environment variables:
   
   ```bash
   # Option 1: Create a .env file (recommended)
   cp .env.example .env
   # Edit .env with your values
   
   # Option 2: Set environment variables directly
   export DB_USERNAME=your_db_user
   export DB_PASSWORD=your_db_password
   export JWT_SECRET=your-secure-jwt-secret
   ```
   
   **Note:** Default values are provided in `docker-compose.yml` for development:
   - `DB_USERNAME` defaults to `expense_user`
   - `DB_PASSWORD` defaults to `expense_password`
   - `JWT_SECRET` defaults to a placeholder (change in production!)

2. **Start Services:**
   ```bash
   # Build and start all services (PostgreSQL + Backend)
   docker-compose up --build

   # Server available at http://localhost:8080
   # PostgreSQL at localhost:5432
   # Swagger UI at http://localhost:8080/swagger-ui.html

   # Run in detached mode
   docker-compose up -d

   # Stop services
   docker-compose down

   # Stop and remove volumes
   docker-compose down -v
   ```

**Using Docker Compose - PostgreSQL Only:**
```bash
# Start only PostgreSQL database
docker-compose up postgres

# In another terminal, run backend locally
./gradlew bootRun
```

**Individual Docker Build:**
```bash
# Build Docker image
docker build -t expense-tracker-server .

# Run with external PostgreSQL
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/expense_tracker \
  -e SPRING_DATASOURCE_USERNAME=expense_user \
  -e SPRING_DATASOURCE_PASSWORD=expense_password \
  expense-tracker-server

# Run with Docker Compose network
docker-compose up postgres -d
docker run -p 8080:8080 --network budget-manager-bie-tjv_default \
  -e SPRING_PROFILES_ACTIVE=docker \
  expense-tracker-server
```

**Docker Environment Variables:**
- `SPRING_DATASOURCE_URL` - PostgreSQL connection URL
- `SPRING_DATASOURCE_USERNAME` - Database username
- `SPRING_DATASOURCE_PASSWORD` - Database password
- `SPRING_PROFILES_ACTIVE` - Active Spring profile (default, docker, test)

### Repository
- **GitLab:** `gitlab.fit.cvut.cz/hsiaogen/budget-manager-bie-tjv`

---

## Client Application

### Architecture

Web-only React application built with Vite:
- Modern React with hooks and functional components
- Client-side routing with React Router
- Responsive design with Tailwind CSS
- RESTful API integration with Axios

### Features

- User authentication and profile management
- Dashboard with spending overview and money source tracking
- Transaction management (add, edit, delete) with source selection and multi-tag support
- Tag management with color-coding and icons (user-owned tags)
- Money source management (bank cards, cash, etc.) with visual indicators
- Monthly spending reports by tag and source
- Favorite tags for quick transaction entry
- Tag templates and suggestions for new users
- Default tags automatically created for new users
- Responsive design for web

### Complex Business Operation: Spending Analysis by Source and Tag

**Description:** Analyzes user spending patterns over the past 3 months, breaks down spending by money source and tags, identifies high-spending sources, and provides spending trend visualizations. Supports multi-tag transactions.

**API Calls Orchestrated:**
1. `GET /api/users/{userId}` - User profile
2. `GET /api/sources?userId={userId}` - Available money sources
3. `GET /api/transactions?userId={userId}&startDate={3mo_ago}&endDate={today}` - Transaction history
4. `GET /api/users/{userId}/tags` - User's tags
5. `GET /api/users/{userId}/favorites` - User's favorite tags
6. `GET /api/tag-templates` - Tag templates for suggestions
7. Client-side analysis:
   - Group transactions by source, tags, and month
   - Handle multi-tag transactions (a transaction can have multiple tags)
   - Calculate total spending per source across all transactions
   - Identify which sources are most used
   - Calculate average transaction amount per source
   - Generate spending breakdown visualizations by tag
8. `GET /api/reports/monthly-spending?userId={userId}&month={current}` - Detailed report
9. `GET /api/reports/spending-by-source?userId={userId}&month={current}` - Source-based breakdown
10. `GET /api/statistics/spending-trends?userId={userId}&months=3` - Trend visualization

### Project Structure

```
frontend/
├── src/
│   ├── components/               # Reusable components
│   ├── screens/                  # App screens
│   ├── services/                 # API integration (Axios)
│   ├── navigation/               # React Router navigation
│   ├── context/                  # React Context state
│   ├── types/                    # TypeScript definitions
│   ├── main.tsx                  # Vite entry point
│   ├── index.css                 # Tailwind CSS imports
│   └── App.tsx                   # Root component
├── index.html                    # HTML entry point
├── vite.config.ts                # Vite configuration
├── tailwind.config.js            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json
```

### Running the Client

#### Prerequisites
- Node.js 18+ and npm 9+
- Server running on `http://localhost:8080`

#### Setup on Arch Linux
```bash
sudo pacman -S nodejs npm
cd frontend
npm install
```

#### Configuration
Create `.env` in the frontend directory:
```env
VITE_API_BASE_URL=http://localhost:8080/api
```

#### Development
```bash
cd frontend
npm run dev
```

The application will start on `http://localhost:3000` (or the next available port).

#### Production Build
```bash
cd frontend

# Build for production
npm run build

# Output will be in frontend/dist/ folder

# Preview production build locally
npm run preview
```

**Docker Deployment (Production):**
```bash
cd frontend

# Build Docker image
docker build -t expense-tracker-client .

# Run with nginx
docker run -p 80:80 expense-tracker-client

# Access at http://localhost
```

**Manual Nginx Deployment:**
```bash
# After building (npm run build)
cd dist

# Copy to nginx web root
sudo cp -r * /var/www/html/

# Or use the included nginx.conf
sudo cp ../nginx.conf /etc/nginx/sites-available/expense-tracker
sudo ln -s /etc/nginx/sites-available/expense-tracker /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**Environment Configuration for Production:**

Create `.env.production` in the frontend directory:
```env
VITE_API_BASE_URL=https://your-api-domain.com/api
```

Then build with:
```bash
npm run build
```

---

## Development

### Git Workflow
- Separate repositories for server and client
- `main` branch for stable releases
- Feature branches for development
- Meaningful commit messages

### Build System
- **Server:** Gradle 8.5 with integrated tests
- **Client:** Vite with npm, hot module replacement during development

### Development Environment
- **Primary:** Arch Linux (full support for both server and client)
- All development done natively on Linux without platform restrictions

---

## Project Checklist

### Server
- [x] Three-layer architecture
- [x] Spring Boot 3.2.0 with Java 17
- [x] ORM (Hibernate/JPA) with PostgreSQL
- [x] 4 entities with M:N associations (user-tag favorites, transaction-tag multi-tag)
- [x] Complete CRUD operations
- [x] Complex JPQL query (monthly spending report by source and tag with multi-tag support)
- [x] Business layer with transactions
- [x] RESTful API
- [x] Proper HTTP status codes
- [x] OpenAPI/Swagger documentation
- [x] Unit, integration, and API tests
- [x] Gradle build system
- [x] Git versioning

### Client
- [x] JavaScript/TypeScript (React)
- [x] Web application (Vite + React Router)
- [x] REST API integration
- [x] Complex business operation (9+ API calls for spending analysis)
- [x] Git versioning
- [x] Arch Linux development

---

## Notes

### Future Improvements
- Data export (CSV, PDF)
- Recurring transaction templates
- Multi-currency support
- Spending alerts and notifications
- Push notifications
- Offline mode with sync
- Dark mode
- Budget planning features (if needed in future versions)

### Known Issues
None currently

## License

MIT