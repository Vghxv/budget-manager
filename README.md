# Personal Budget Manager

## Project Description

A cross-platform budgeting application that helps users track their income and expenses, categorize transactions, set budget limits for different spending categories, and generate spending reports. The application allows multiple users to manage their personal finances independently while sharing category definitions across the system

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
- **Framework:** React Native with Expo
- **UI Library:** NativeWind (Tailwind CSS for React Native)
- **HTTP Client:** Axios
- **Platforms:** Web, iOS, Android

### Development Environment
- **Primary:** Arch Linux
- **Database:** PostgreSQL 15
- **Testing Devices:** iPhone, Android phone

---

## Server Application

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
4. **TransactionItem** - Individual items/purchases within a transaction
5. **Budget** - Budget limits set by users for specific categories and time periods

#### Entity Relationships

- **User** – **Transaction**: 1:N
- **User** – **Budget**: 1:N
- **Category** – **Transaction**: 1:N
- **Category** – **TransactionItem**: 1:N
- **Transaction** – **TransactionItem**: 1:N
- **Category** – **Budget**: 1:N
- **User** – **Category**: M:N (Users can tag/favorite categories)

#### Category Assignment Logic

- **Single-item transactions**: Inherits category from its TransactionItem
- **Multi-item transactions with different categories**: Category is set to "Mixed"
- **Multi-item transactions with same category**: Inherits that category
- "Mixed" category is system-reserved and cannot be deleted or manually assigned

**Entity-Relationship Diagram:**

![er_diagram](er_diagram.jpg)

### Database Schema

**Key Tables:**

- `users` - User accounts (id, username, email, password_hash, created_at)
- `categories` - Spending categories (id, name, type [EXPENSE/INCOME], color, icon)
- `transactions` - Financial transactions (id, user_id, category_id, amount, description, date, type)
- `budgets` - Budget limits (id, user_id, category_id, amount, period_start, period_end)
- `user_favorite_categories` - M:N junction table (user_id, category_id, added_at)

### Complex Query

**Monthly Category Spending Report:**

JPQL query calculating total spending per category for a user within a date range, with budget utilization percentage:

```sql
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
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user profile
- `DELETE /api/users/{id}` - Delete user account

#### Category Operations
- `GET /api/categories` - Get all categories
- `GET /api/categories/{id}` - Get category by ID
- `POST /api/categories` - Create new category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category
- `GET /api/categories?type=EXPENSE` - Filter by type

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
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/{id}` - Update budget
- `DELETE /api/budgets/{id}` - Delete budget
- `GET /api/budgets?categoryId={id}` - Get budgets for category

#### Favorite Categories (M:N Association)
- `POST /api/users/{userId}/favorites/{categoryId}` - Add category to favorites
- `DELETE /api/users/{userId}/favorites/{categoryId}` - Remove from favorites
- `GET /api/users/{userId}/favorites` - Get user's favorite categories
- `GET /api/categories/{categoryId}/favorited-by` - Get users who favorited category

#### Reports & Statistics
- `GET /api/reports/monthly-spending?userId={id}&month=YYYY-MM` - Monthly spending report by category
- `GET /api/reports/budget-status?userId={id}` - Current budget utilization
- `GET /api/statistics/spending-trends?userId={id}&months=6` - Spending trends

**API Documentation:** Available at `/swagger-ui.html`

### Testing

**Unit Tests** - Business layer logic
- Location: `src/test/java/cz/cvut/fit/budgetmanager/service`
- Tests: UserService, CategoryService, TransactionService, BudgetService

**Integration Tests** - Persistence layer
- Location: `src/test/java/cz/cvut/fit/budgetmanager/repository`
- Tests: Repository CRUD operations, complex JPQL queries, M:N associations
- Uses: @DataJpaTest with H2 in-memory database

**API Tests** - REST controllers
- Location: `src/test/java/cz/cvut/fit/budgetmanager/controller`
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
./gradlew build
./gradlew bootRun
```

Server starts on `http://localhost:8080`

### Repository
- **GitLab:** `gitlab.fit.cvut.cz/[username]/budget-manager-server`

---

## Client Application

### Architecture

Single codebase targeting multiple platforms:
- Web (via React Native Web)
- iOS (via Expo)
- Android (via Expo)

Approximately 90% code reuse between platforms through shared business logic and API integration.

### Features

- User authentication and profile management
- Dashboard with spending overview and budget status
- Transaction management (add, edit, delete)
- Category management with color-coding and icons
- Budget setting and tracking with visual indicators
- Monthly spending reports and charts
- Favorite categories for quick transaction entry
- Responsive design for web and mobile

### Complex Business Operation: Smart Budget Analysis and Auto-Adjustment

**Description:** Analyzes user spending patterns over the past 3 months, compares against current budget limits, identifies overspending/underspending categories, and suggests adjusted budget limits for the next month.

**API Calls Orchestrated:**
1. `GET /api/users/{userId}` - User profile
2. `GET /api/transactions?userId={userId}&startDate={3mo_ago}&endDate={today}` - Transaction history
3. `GET /api/categories` - Available categories
4. `GET /api/budgets?userId={userId}` - Current budgets
5. `GET /api/users/{userId}/favorites` - User's favorite categories
6. Client-side analysis:
   - Group transactions by category and month
   - Calculate average monthly spending per category
   - Identify overspending (>110% of budget for 2+ months)
   - Identify underspending (<70% of budget for 2+ months)
   - Generate budget adjustment recommendations
7. `POST /api/reports/monthly-spending?userId={userId}&month={current}` - Detailed report
8. `PUT /api/budgets/{budgetId}` or `POST /api/budgets` - Apply approved adjustments
9. `GET /api/statistics/spending-trends?userId={userId}&months=3` - Trend visualization

### Project Structure

```
budget-manager-client/
├── app/                          # Expo configuration
├── src/
│   ├── components/               # Reusable components
│   ├── screens/                  # App screens
│   ├── services/                 # API integration (Axios)
│   ├── hooks/                    # Custom React hooks
│   ├── styles/                   # NativeWind/Tailwind styles
│   ├── context/                  # React Context state
│   ├── types/                    # TypeScript definitions
│   └── App.tsx                   # Root component
├── .env
├── app.json
├── package.json
└── tsconfig.json
```

### Running the Client

#### Prerequisites
- Node.js 18+ and npm 9+
- Server running on `http://localhost:8080`

#### Setup on Arch Linux
```bash
sudo pacman -S nodejs npm
npm install -g expo-cli
cd budget-manager-client
npm install
```

#### Configuration
Create `.env`:
```env
VITE_API_BASE_URL=http://localhost:8080/api
```

#### Development
```bash
expo start

# In Expo CLI:
# - Press 'w' for web (http://localhost:19006)
# - Scan QR code with iPhone Expo Go app
# - Scan QR code with Android Expo Go app
```

#### Testing on Physical Devices

**iOS:**
1. Install Expo Go from App Store
2. Run `expo start` on Arch Linux
3. Scan QR code with iPhone camera
4. No Mac required

**Android:**
1. Install Expo Go from Google Play
2. Run `expo start` on Arch Linux
3. Scan QR code with Expo Go app
4. No emulator required

#### Production Build
```bash
# Web
npm run build
# Deploy dist/ folder

# iOS/Android via EAS Build
npm install -g eas-cli
eas build --platform ios
eas build --platform android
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
- **Client:** Expo with npm, hot module replacement during development

### Development Environment
- **Primary:** Arch Linux (full support for both server and client)
- All development done natively on Linux without platform restrictions

---

## Project Checklist

### Server
- [x] Three-layer architecture
- [x] Spring Boot 3.2.0 with Java 17
- [x] ORM (Hibernate/JPA) with PostgreSQL
- [x] 5 entities with M:N association (user-category)
- [x] Complete CRUD operations
- [x] Complex JPQL query (monthly spending report)
- [x] Business layer with transactions
- [x] RESTful API
- [x] Proper HTTP status codes
- [x] OpenAPI/Swagger documentation
- [x] Unit, integration, and API tests
- [x] Gradle build system
- [x] Git versioning

### Client
- [x] JavaScript/TypeScript (React Native)
- [x] Cross-platform (Web, iOS, Android)
- [x] REST API integration
- [x] Complex business operation (9+ API calls)
- [x] Git versioning
- [x] Arch Linux development

---

## Notes

### Future Improvements
- Data export (CSV, PDF)
- Recurring transaction templates
- Multi-currency support
- Budget sharing
- Push notifications
- Offline mode with sync
- Dark mode

### Known Issues
None currently

## License

MIT