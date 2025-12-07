# **Semestral Project Requirements**

This document summarizes the full requirements for the BIE-TJV semestral project, including the server part, client part, submission rules, and evaluation process.

---

## **1. Overview**

The semestral project consists of a **client–server application**.
The **server** must be a Java/Spring three-layer application with a relational database and full CRUD for at least three domain types.
The **client** must use the server’s REST API and implement one complex business operation.

---

## **2. Server Part Requirements**

### **2.1 Architecture**

* Mandatory **three-layer structure**:

  * **Persistence layer** (ORM)
  * **Business/application layer**
  * **Presentation layer (REST API)**
* Must use **Spring Framework**.
* Must be written in **Java** (other JVM languages only with tutor approval).

### **2.2 Database**

* Must use **ORM** in the persistence layer.
* Must use a **relational database server**:

  * **Persistent storage**
  * **Supports concurrent requests**
* **NOT allowed**: in-memory or embedded DB (e.g., SQLite).
* Student may choose any suitable RDBMS.

### **2.3 Data Model**

* At least **three entities**.
* Must include **one many-to-many association**:

  * Implies **≥4 tables**.
  * Missing/incorrect M:N association → **–4 points**.

### **2.4 CRUD Requirements**

* Full CRUD operations for:

  * All entities
  * The M:N association
* Non-working operation → **–0.5 points** each.

### **2.5 Complex Query**

* At least **one JPQL complex query**, involving multiple tables.
* Missing → **–4 points**.

### **2.6 Business Layer**

* Clearly separated.
* Delegates operations to persistence layer.
* Must use **transactions** appropriately.
* Improper layering → **–5 points per issue**.

### **2.7 REST API**

* Exposes **all business operations**.
* Must follow **REST standards**.
* REST violations → **–1 point** per case.
* Missing/incorrect operations → **–2 points**.
* Must not return **HTTP 500** for invalid requests (only for server-side errors).

  * Violation → **–1 point** per case.

### **2.8 API Documentation**

* Must be **complete and machine-readable**.

  * Example: **OpenAPI/Swagger**.
* Covers:

  * Endpoints
  * Operations
  * Data formats
* Poor/missing docs → **–2 points**.

### **2.9 Automated Tests**

* Must include **three types of tests** taught in the course.
* Missing/poor tests → up to **–4 points**.
* Tests must run automatically via **Gradle**.

### **2.10 Version Control**

* Must use **Git**.
* Must be hosted on **Gitlab FIT**:

  * Repo format: `gitlab.fit.cvut.cz/<username>/<server_repo>`.
  * Development + submission both in Gitlab.

---

## **3. Client Part Requirements**

### **3.1 General**

* Any language.
* Any UI:

  * Web, GUI, CLI, etc.
* Uses the server’s **REST API**.

### **3.2 Business Operation**

* Must implement a **complex business logic operation**:

  * A single action composed of **multiple CRUD calls** to the server.
  * Must be approved by the tutor before **Checkpoint 1**.

### **3.3 Version Control**

* Must be versioned in **Gitlab FIT**:

  * Repo format: `gitlab.fit.cvut.cz/<username>/<client_repo>`.

### **3.4 Penalties**

* Non-working complex operation → **–15 points**.
* Missing/poor client app → **–20 points**.

---

## **4. Submission Requirements**

### **4.1 Where to Submit**

* Everything must be in Gitlab FIT.
* Use **main/master branch** only.
* Can use one or multiple repositories.
* Must clearly indicate which repositories belong to the TJV project.

### **4.2 Project Documentation**

Each repo must contain a **README** with:

* How to **build and run**:

  * Server
  * Client
  * External dependencies (DB, runtime, versions)
* How to use the **REST API**:

  * Examples recommended:

    * IntelliJ `.http` file
    * Postman collection
* Include authentication info (if applicable).

---

## **5. Checkpoint 1 (Week 4)**

Submit the project **specification**:

* **Data description** (conceptual model: relational or object).
* **Complex query description** (in words).
* **Complex business operation description** (in words).

Stored as **README** in your project repo.

---

## **6. Complete Project Deadline**

* **5 January 2025**
* Late penalty:

  * **–10 points per week**.

---

## **7. Pre-Session Requirements (Commit Freeze)**

All conditions below must be met **72 hours before the submitting session**:

* The tutor will review the code in Gitlab.
* **No commits** after the freeze:

  * If you commit, you risk losing points and the changes may be ignored.
  * Last commit timestamp is used for late penalty.
* Make sure:

  * The tutor has access (role **Reporter** or higher).
  * Main branch contains the final version (merge before freeze).
* Remove or hide obsolete TJV projects.

---

## **8. Submitting Session**

### **You must:**

* Schedule a session via KOS.
* Have both **client and server fully runnable**.
* Prepare:

  * Demo scenario for the client app.
  * HTTP requests to show:

    * CRUD for all entities
    * M:N operations
    * Complex query

### **During the Session**

You will be asked about:

* Your code (client & server)
* Tests
* Annotations, design decisions
* General concepts from the course

### **Important:**

* The session is **not a consultation**.
* If the tutor has to help you run the project → **you lose points**.

---

## **9. In-Person Session**

* Bring a functional environment.
* Or ensure your project can run on campus machines.

---

## **10. Virtual Session (MS Teams)**

Requirements:

* Working **webcam** (identity verification).
* Working **microphone + speakers/headphones**.
* Working **screen sharing**.

Without these, the session cannot proceed.

