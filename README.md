# Milestone 3

**Project**: Sakila DVD Rental Store Management System
**Milestone**: 3
**Features Implemented**: 5

---

## Summary

This milestone implements remaining 5 advanced features for rental transaction management and customer administration, completing the remaining user stories from the original requirements since I already had implemented 2 features in prev milestone.

---

## Features Implemented

### 1. **Rent Film to Customer**
- **Location**: Films Page → Film Details → "Rent This Film" button
- **Functionality**:
  - Search customer by ID or name (autocomplete)
  - Select customer from dropdown
  - Creates rental transaction
  - Updates film availability automatically
- **Backend**: `POST /api/films/<film_id>/rent`

### 2. **Edit Customer Details**
- **Location**: Customers Page → Customer Details → "Edit Customer" button
- **Functionality**:
  - Pre-filled form with existing customer data
  - Update name, email, address, phone, active status
  - Form validation
- **Backend**: `PUT /api/customers/<id>` (existed from Milestone 2)

### 3. **Delete Customer**
- **Location**: Customers Page → Customer Details → "Delete" button (red)
- **Functionality**:
  - Confirmation dialog
  - Safety check: Cannot delete if customer has active rentals
  - Refreshes customer list after deletion
- **Backend**: `DELETE /api/customers/<id>` (existed from Milestone 2)

### 4. **Enhanced Rental History**
- **Location**: Customers Page → Customer Details (auto-displayed)
- **Functionality**:
  - **Active Rentals** section (red heading) - Currently rented films
  - **Rental History** section (gray heading) - Returned films
  - Overdue detection with visual indicators (red badge, yellow background)
  - Shows days rented vs allowed duration (e.g., "7 / 5 days")
- **Backend**: Enhanced `GET /api/customers/<id>` with rental separation

### 5. **Mark Rental as Returned**
- **Location**: Customers Page → Customer Details → Active Rentals → "Mark Returned" button
- **Functionality**:
  - Confirmation dialog
  - Updates return_date to current timestamp
  - Rental moves from Active to History section
  - Updates inventory availability
- **Backend**: `PUT /api/rentals/<id>/return`

---

### Start Backend (Terminal 1)
```bash
cd ~/sakila-rental-store/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```
Backend runs on: **http://localhost:5000**

### Start Frontend (Terminal 2)
```bash
cd ~/sakila-rental-store/frontend
npm install
npm start
```
Frontend runs on: **http://localhost:3000**

---

## How to Test Each Feature

### Feature 1: Rent Film
1. Go to http://localhost:3000/films
2. Search "American" → Click any film with available copies
3. Click "Rent This Film" button
4. Type "1" or "Mary" in search box
5. Select customer → Click "Confirm Rental"
6. Success message + availability decreases

### Feature 2: Edit Customer
1. Go to http://localhost:3000/customers
2. Click "View Details" on any customer
3. Click "Edit Customer" button (blue)
4. Modify name or email → Click "Save Changes"
5. Customer details update

### Feature 3: Delete Customer
1. Find customer **without** active rentals
2. Click "View Details" → Click "Delete" button (red)
3. Confirm deletion
4. Customer removed from list
5. Try deleting customer **with** active rentals → Error message prevents deletion

### Feature 4: View Enhanced History
1. View any customer with rentals
2. See **"Active Rentals"** section (films currently rented)
3. Check for OVERDUE badges (red) on late rentals
4. Scroll to **"Rental History"** section (returned films)
5. Both sections display correctly

### Feature 5: Return Rental
1. Find customer with active rentals
2. In "Active Rentals" section, click "Mark Returned"
3. Confirm
4. Rental moves to History section + active count decreases

---

## New API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/films/<film_id>/rent` | Rent film to customer |
| PUT | `/api/rentals/<rental_id>/return` | Mark rental as returned |
| GET | `/api/rentals/<rental_id>` | Get rental details |

**Note**: Edit and Delete customer endpoints already existed from Milestone 2.
