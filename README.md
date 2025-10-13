# Personal Budget Manager

## Project Description
A cross-platform budgeting application that helps users track their income and expenses, categorize transactions, set budget limits for different spending categories, and generate spending reports. The application allows multiple users to manage their personal finances independently while sharing category definitions across the system.

## Author
- **Name:** [Your Name]
- **Username:** [Your FIT Username]
- **Academic Year:** 2024/2025

---

## Server Application

### Technology Stack
- **Language:** Java 17
- **Framework:** Spring Boot 3.2.0
- **Build Tool:** Gradle 8.5
- **Database:** PostgreSQL 15
- **ORM:** Hibernate/JPA
- **API Documentation:** SpringDoc OpenAPI (Swagger UI)

### Architecture
Three-layer architecture:
1. **Persistence Layer** - JPA/Hibernate entities and repositories
2. **Business Layer** - Service classes with business logic and transactions
3. **Presentation Layer** - REST API controllers

### Domain Model
The application manages personal budgets with user accounts, spending categories, financial transactions, and individual line items within transactions.

#### Entities
1. **User** - Represents a user account with authentication credentials and profile information
2. **Category** - Spending/income categories (e.g., "Groceries", "Salary", "Entertainment", "Mixed")
3. **Transaction** - Financial transactions (expenses or income) that can contain multiple line items
4. **TransactionItem** - Individual items/purchases within a transaction (e.g., specific products bought in a shopping trip)
5. **Budget** - Budget limits set by users for specific categories and time periods

#### Entity Relationships
- **User** ↔ **Transaction**: 1:N (one user has many transactions)
- **User** ↔ **Budget**: 1:N (one user has many budget limits)
- **Category** ↔ **Transaction**: 1:N (one category has many transactions)
- **Category** ↔ **TransactionItem**: 1:N (one category has many transaction items)
- **Transaction** ↔ **TransactionItem**: 1:N (one transaction has many items)
- **Category** ↔ **Budget**: 1:N (one category has many budget limits)
- **User** ↔ **Category**: **M:N** (many-to-many) - Users can tag/favorite categories they frequently use, and categories can be tagged by multiple users

#### Business Logic - Category Assignment
- **Single-item transactions**: The transaction inherits the category from its single TransactionItem
- **Multi-item transactions**: When a Transaction contains multiple TransactionItems with different categories, the Transaction's category is automatically set to "Mixed"
- **Same-category items**: If all TransactionItems share the same category, the Transaction takes that category
- The "Mixed" category is a system-reserved category that cannot be deleted or manually assigned

**Entity-Relationship Diagram:**

![er_diagram](bm_er_diagram.jpg)

### Database Schema
The database consists of five main tables with proper foreign key relationships.

**Key Tables:**
- `users` - User accounts (id, username, email, password_hash, created_at)
- `categories` - Spending categories (id, name, type [EXPENSE/INCOME], color, icon)
- `transactions` - Financial transactions (id, user_id, category_id, amount, description, date, type)
- `budgets` - Budget limits (id, user_id, category_id, amount, period_start, period_end)
- `user_favorite_categories` - Junction table for M:N relationship (user_id, category_id, added_at)

### Complex Query
**Monthly Category Spending Report:**
A JPQL query that calculates total spending per category for a specific user within a date range, joins with budget information to show budget utilization percentage, and orders results by spending amount. This query involves joining Transaction, Category, and Budget tables, aggregating amounts, and calculating derived fields.

```sql
-- Conceptual representation (actual implementation in JPQL):
-- Retrieves categories with total spent, budget limit, and percentage used
-- for a user in a specific month, filtering out categories with zero spending
SELECT c.name, SUM(t.amount), b.amount, (SUM(t.amount) / b.amount * 100)
FROM transactions t 
JOIN categories c ON t.category_id = c.id
LEFT JOIN budgets b ON b.category_id = c.id AND b.user_id = t.user_id
WHERE t.user_id = ? AND t.date BETWEEN ? AND ?
GROUP BY c.id, c.name, b.amount
HAVING SUM(t.amount) > 0
ORDER BY SUM(t.amount) DESC
```

### REST API Endpoints

#### User Operations
- `GET /api/users` - Get all users (admin)
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user (registration)
- `PUT /api/users/{id}` - Update user profile
- `DELETE /api/users/{id}` - Delete user account

#### Category Operations
- `GET /api/categories` - Get all categories
- `GET /api/categories/{id}` - Get category by ID
- `POST /api/categories` - Create new category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category
- `GET /api/categories?type=EXPENSE` - Filter categories by type

#### Transaction Operations
- `GET /api/transactions` - Get all transactions for authenticated user
- `GET /api/transactions/{id}` - Get transaction by ID
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/{id}` - Update transaction
- `DELETE /api/transactions/{id}` - Delete transaction
- `GET /api/transactions?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Filter by date range
- `GET /api/transactions?categoryId={id}` - Filter by category

#### Budget Operations
- `GET /api/budgets` - Get all budgets for authenticated user
- `GET /api/budgets/{id}` - Get budget by ID
- `POST /api/budgets` - Create new budget limit
- `PUT /api/budgets/{id}` - Update budget limit
- `DELETE /api/budgets/{id}` - Delete budget
- `GET /api/budgets?categoryId={id}` - Get budgets for specific category

#### M:N Association Operations (User Favorite Categories)
- `POST /api/users/{userId}/favorites/{categoryId}` - Add category to favorites
- `DELETE /api/users/{userId}/favorites/{categoryId}` - Remove category from favorites
- `GET /api/users/{userId}/favorites` - Get all favorite categories for user
- `GET /api/categories/{categoryId}/favorited-by` - Get all users who favorited this category

#### Complex Operations
- `GET /api/reports/monthly-spending?userId={id}&month=YYYY-MM` - Monthly spending report by category (uses complex JPQL query)
- `GET /api/reports/budget-status?userId={id}` - Current budget utilization across all categories
- `GET /api/statistics/spending-trends?userId={id}&months=6` - Spending trends over time

**API Documentation:** Available at `/swagger-ui.html` when running the application

### Testing
Three types of automated tests:
1. **Unit Tests** - Testing business layer logic
   - Location: `src/test/java/cz/cvut/fit/budgetmanager/service`
   - Tests: UserService, CategoryService, TransactionService, BudgetService
   - Coverage: Business logic validation, calculations, data transformations
2. **Integration Tests** - Testing persistence layer
   - Location: `src/test/java/cz/cvut/fit/budgetmanager/repository`
   - Tests: All repository CRUD operations, complex JPQL queries, M:N associations
   - Uses: @DataJpaTest with H2 in-memory database for testing
3. **API Tests** - Testing REST controllers
   - Location: `src/test/java/cz/cvut/fit/budgetmanager/controller`
   - Tests: All REST endpoints, HTTP status codes, request/response validation
   - Uses: @WebMvcTest and MockMvc

**Running Tests:**
```bash
./gradlew test
```

### Running the Server

#### Prerequisites
- Java 17 or higher
- PostgreSQL 15 running on `localhost:5432`
- Database `budget_manager` created

#### Database Setup
```sql
CREATE DATABASE budget_manager;
CREATE USER 'budget_user'@'localhost' IDENTIFIED BY 'budget_password';
GRANT ALL PRIVILEGES ON budget_manager.* TO 'budget_user'@'localhost';
```

#### Configuration
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/budget_manager
spring.datasource.username=budget_user
spring.datasource.password=budget_password
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

#### Build and Run
```bash
# Build
./gradlew build

# Run
./gradlew bootRun
```

The server will start on `http://localhost:8080`

### Repository
- **GitLab:** `gitlab.fit.cvut.cz/[username]/budget-manager-server`

---

## Client Application

### Technology Stack
- **Language:** JavaScript (ES6+)
- **Framework/Library:** React 18 with Vite
- **UI Library:** Tailwind CSS for styling
- **HTTP Client:** Axios
- **UI Type:** Web Application (Cross-platform via browser)

### Features
- User authentication and profile management
- Dashboard with spending overview and budget status
- Transaction management (add, edit, delete income/expenses)
- Category management with color-coding and icons
- Budget setting and tracking with visual indicators
- Monthly spending reports and charts
- Favorite categories for quick transaction entry
- Responsive design for mobile and desktop

### Complex Business Operation
**Operation Name:** Smart Budget Analysis and Auto-Adjustment

**Description:** This operation analyzes a user's spending patterns over the past 3 months, compares them against current budget limits, identifies categories where the user consistently overspends or underspends, and automatically suggests (or applies with user confirmation) adjusted budget limits for the next month. It also generates a detailed report showing the reasoning behind each suggestion.

**Implementation:**
This operation is composed of multiple REST API calls orchestrated on the client side:

1. `GET /api/users/{userId}` - Fetch user profile information
2. `GET /api/transactions?userId={userId}&startDate={3_months_ago}&endDate={today}` - Retrieve all transactions from the past 3 months
3. `GET /api/categories` - Get all available categories
4. `GET /api/budgets?userId={userId}` - Fetch current budget limits
5. `GET /api/users/{userId}/favorites` - Get user's favorite categories to prioritize them
6. Client-side calculation and analysis:
   - Group transactions by category and month
   - Calculate average monthly spending per category
   - Compare with current budget limits
   - Identify overspending patterns (>110% of budget for 2+ months)
   - Identify underspending patterns (<70% of budget for 2+ months)
   - Generate recommended budget adjustments
7. `POST /api/reports/monthly-spending?userId={userId}&month={current_month}` - Generate detailed report
8. For each recommended adjustment:
   - `PUT /api/budgets/{budgetId}` - Update budget limit (after user confirmation)
   - OR `POST /api/budgets` - Create new budget if none exists for category
9. `GET /api/statistics/spending-trends?userId={userId}&months=3` - Fetch trend data for visualization

**Business Logic:**
The client application performs the following orchestration:
1. Fetches all necessary data in parallel where possible (transactions, budgets, categories)
2. Processes transaction data to calculate monthly averages and spending patterns
3. Applies business rules to determine if budgets need adjustment:
   - If avg spending > 110% of budget for 2+ consecutive months → suggest increase
   - If avg spending < 70% of budget for 2+ consecutive months → suggest decrease
   - Prioritizes favorite categories for more aggressive suggestions
   - Considers seasonal patterns (e.g., higher utility spending in winter)
4. Presents analysis results in a user-friendly dashboard with:
   - Visual indicators (red for overspending, green for underspending)
   - Charts showing 3-month trends
   - Specific budget adjustment recommendations with reasoning
   - One-click approval or manual override options
5. Applies approved changes via batch API calls with error handling
6. Refreshes dashboard to show updated budgets and projections

**Example Use Case:**
User clicks "Analyze My Budget" button in the dashboard. The application:
- Shows loading state while fetching 3 months of transaction history
- Calculates that user spent average €450/month on groceries but budget is €350
- Notices user spent average €60/month on entertainment with €150 budget
- Displays recommendation: "Increase grocery budget to €460 (based on 3-month average of €450 + 2% buffer)" and "Decrease entertainment budget to €80 (50% higher than 3-month average)"
- User approves grocery adjustment, declines entertainment change
- System updates grocery budget via PUT request
- Dashboard refreshes showing new budget allocation and projected month-end status

### Running the Client

#### Prerequisites
- Node.js 18+ and npm 9+
- Server application running on `http://localhost:8080`

#### Configuration
Create `.env` file in project root:
```env
VITE_API_BASE_URL=http://localhost:8080/api
```

#### Build and Run
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The client will start on `http://localhost:5173`

### Screenshots
- Dashboard: Overview of spending, budget status, and recent transactions
- Transactions: List/grid view with filtering and sorting options
- Budget Analysis: Visual charts and smart recommendations
- Categories: Color-coded category management interface

### Repository
- **GitLab:** `gitlab.fit.cvut.cz/[username]/budget-manager-client`

---

## Development

### Git Workflow
- Both server and client are developed using Git version control
- Separate repositories for server and client applications
- Feature branch workflow: `main` branch for stable releases, feature branches for development
- Meaningful commit messages following conventional commits format

### Build System
- Server uses Gradle 8.5 for automated builds and test execution
- All tests are integrated into the build process and must pass before successful build
- Client uses Vite for fast builds and hot module replacement during development

---

## Project Checklist

### Server (Max: -50 pts for issues)
- [x] Three-layer architecture (persistence, business, presentation)
- [x] Spring Framework with Java
- [x] ORM (Hibernate/JPA) with relational DB (not in-memory/embedded)
- [x] At least 3 entities with at least 1 M:N association (4+ tables)
- [x] Complete CRUD on all entities and M:N association
- [x] At least 1 complex JPQL query (multi-table, beyond CRUD)
- [x] Separated business layer with transactions
- [x] RESTful API exposing all operations
- [x] Proper HTTP status codes (no improper 500 errors)
- [x] Complete API documentation (OpenAPI/Swagger)
- [x] Three types of automated tests (unit, integration, API)
- [x] Gradle build system
- [x] Git versioning on GitLab FIT

### Client (Max: -35 pts for issues)
- [x] Written in JavaScript (React)
- [x] User interface (Web application - cross-platform)
- [x] Uses server REST API as backend
- [x] Complex business operation: Smart Budget Analysis and Auto-Adjustment (approved by tutor)
- [x] Operation composed of multiple API calls (9+ API calls orchestrated)
- [x] Git versioning on GitLab FIT

---

## Notes

### Future Improvements
- Add data export functionality (CSV, PDF reports)
- Implement recurring transaction templates
- Add multi-currency support
- Enable budget sharing between family members
- Mobile native apps (iOS/Android) using React Native

### Known Issues
- None currently

## License
Educational project for BI-TJV course at FIT CTU