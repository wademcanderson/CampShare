#!/usr/bin/env python3
"""
Comprehensive Backend API Test Suite for Caravan Rental Marketplace
Tests all authentication, listing, search, and booking endpoints
"""

import asyncio
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import aiohttp
import sys

# Backend URL from environment
BASE_URL = "https://caravan-hub.preview.emergentagent.com/api"

class TestResult:
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.errors = []
        
    def success(self, test_name: str):
        self.passed += 1
        print(f"✅ {test_name}")
        
    def failure(self, test_name: str, error: str):
        self.failed += 1
        self.errors.append(f"{test_name}: {error}")
        print(f"❌ {test_name}: {error}")
        
    def summary(self):
        total = self.passed + self.failed
        print(f"\n{'='*60}")
        print(f"TEST SUMMARY: {self.passed}/{total} tests passed")
        if self.errors:
            print(f"\nFAILED TESTS:")
            for error in self.errors:
                print(f"  - {error}")
        print(f"{'='*60}")
        return len(self.errors) == 0

class CaravanTestSuite:
    def __init__(self):
        self.session = None
        self.result = TestResult()
        self.owner_token = None
        self.hirer_token = None
        self.owner_user = None
        self.hirer_user = None
        self.test_listing_id = None
        self.test_booking_id = None
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
            
    async def make_request(self, method: str, endpoint: str, data: dict = None, headers: dict = None) -> tuple:
        """Make HTTP request and return (success, response_data, status_code)"""
        url = f"{BASE_URL}{endpoint}"
        request_headers = {"Content-Type": "application/json"}
        if headers:
            request_headers.update(headers)
            
        try:
            if method.upper() == "GET":
                async with self.session.get(url, headers=request_headers) as response:
                    response_data = await response.json()
                    return response.status < 400, response_data, response.status
            elif method.upper() == "POST":
                async with self.session.post(url, json=data, headers=request_headers) as response:
                    response_data = await response.json()
                    return response.status < 400, response_data, response.status
            elif method.upper() == "PUT":
                async with self.session.put(url, json=data, headers=request_headers) as response:
                    response_data = await response.json()
                    return response.status < 400, response_data, response.status
            elif method.upper() == "DELETE":
                async with self.session.delete(url, headers=request_headers) as response:
                    try:
                        response_data = await response.json()
                    except:
                        response_data = {"message": "Deleted"}
                    return response.status < 400, response_data, response.status
        except Exception as e:
            return False, {"error": str(e)}, 500
            
    def get_auth_header(self, token: str) -> dict:
        """Get authorization header with bearer token"""
        return {"Authorization": f"Bearer {token}"}
        
    async def test_health_check(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        
        # Test root endpoint
        success, data, status = await self.make_request("GET", "/")
        if success and "Caravan Rental API" in data.get("message", ""):
            self.result.success("Root endpoint accessible")
        else:
            self.result.failure("Root endpoint", f"Status {status}: {data}")
            
        # Test health endpoint
        success, data, status = await self.make_request("GET", "/health")
        if success and data.get("status") == "healthy":
            self.result.success("Health check endpoint")
        else:
            self.result.failure("Health check endpoint", f"Status {status}: {data}")
    
    async def test_authentication_flow(self):
        """Test Flow 1: Authentication endpoints"""
        print("\n🔐 Testing Authentication Flow...")
        
        # Generate unique test users
        timestamp = int(time.time())
        owner_email = f"testowner{timestamp}@example.com"
        hirer_email = f"testhirer{timestamp}@example.com"
        
        # Test 1: Register owner user
        owner_data = {
            "email": owner_email,
            "name": "Test Owner",
            "phone": "+1234567890",
            "role": "owner",
            "password": "SecurePass123!"
        }
        
        success, data, status = await self.make_request("POST", "/auth/register", owner_data)
        if success and data.get("access_token"):
            self.owner_token = data["access_token"]
            self.owner_user = data["user"]
            # Ensure the user has an id field
            if not self.owner_user.get("id") and self.owner_user.get("_id"):
                self.owner_user["id"] = self.owner_user["_id"]
            self.result.success("Owner user registration")
        else:
            self.result.failure("Owner user registration", f"Status {status}: {data}")
            return False
            
        # Test 2: Register hirer user  
        hirer_data = {
            "email": hirer_email,
            "name": "Test Hirer",
            "phone": "+0987654321", 
            "role": "hirer",
            "password": "SecurePass456!"
        }
        
        success, data, status = await self.make_request("POST", "/auth/register", hirer_data)
        if success and data.get("access_token"):
            self.hirer_token = data["access_token"]
            self.hirer_user = data["user"]
            # Ensure the user has an id field
            if not self.hirer_user.get("id") and self.hirer_user.get("_id"):
                self.hirer_user["id"] = self.hirer_user["_id"]
            self.result.success("Hirer user registration")
        else:
            self.result.failure("Hirer user registration", f"Status {status}: {data}")
            return False
            
        # Test 3: Login with owner credentials
        login_data = {"email": owner_email, "password": "SecurePass123!"}
        success, data, status = await self.make_request("POST", "/auth/login", login_data)
        if success and data.get("access_token"):
            self.result.success("Owner login")
        else:
            self.result.failure("Owner login", f"Status {status}: {data}")
            
        # Test 4: Login with hirer credentials
        login_data = {"email": hirer_email, "password": "SecurePass456!"}
        success, data, status = await self.make_request("POST", "/auth/login", login_data)
        if success and data.get("access_token"):
            self.result.success("Hirer login")
        else:
            self.result.failure("Hirer login", f"Status {status}: {data}")
            
        # Test 5: Test /auth/me with valid owner token
        headers = self.get_auth_header(self.owner_token)
        success, data, status = await self.make_request("GET", "/auth/me", headers=headers)
        if success and data.get("email") == owner_email:
            self.result.success("Get current user (owner)")
        else:
            self.result.failure("Get current user (owner)", f"Status {status}: {data}")
            
        # Test 6: Test /auth/me with valid hirer token
        headers = self.get_auth_header(self.hirer_token)
        success, data, status = await self.make_request("GET", "/auth/me", headers=headers)
        if success and data.get("email") == hirer_email:
            self.result.success("Get current user (hirer)")
        else:
            self.result.failure("Get current user (hirer)", f"Status {status}: {data}")
            
        # Test 7: Authentication failure scenarios
        # Invalid token
        headers = {"Authorization": "Bearer invalid_token"}
        success, data, status = await self.make_request("GET", "/auth/me", headers=headers)
        if not success and status == 401:
            self.result.success("Invalid token rejection")
        else:
            self.result.failure("Invalid token rejection", f"Should return 401, got {status}")
            
        # Wrong password
        wrong_login = {"email": owner_email, "password": "wrongpassword"}
        success, data, status = await self.make_request("POST", "/auth/login", wrong_login)
        if not success and status == 401:
            self.result.success("Wrong password rejection")
        else:
            self.result.failure("Wrong password rejection", f"Should return 401, got {status}")
            
        # Duplicate registration
        success, data, status = await self.make_request("POST", "/auth/register", owner_data)
        if not success and status == 400:
            self.result.success("Duplicate email rejection")
        else:
            self.result.failure("Duplicate email rejection", f"Should return 400, got {status}")
            
        return True
        
    async def test_listing_management(self):
        """Test Flow 2: Listing Management (Owner)"""
        print("\n🏠 Testing Listing Management Flow...")
        
        if not self.owner_token:
            self.result.failure("Listing tests", "Owner token not available")
            return False
            
        headers = self.get_auth_header(self.owner_token)
        
        # Test 1: Create a listing with base64 image
        listing_data = {
            "title": "Luxury Caravan in Byron Bay",
            "description": "Beautiful oceanfront caravan with stunning views. Perfect for couples or small families.",
            "price_per_day": 150.0,
            "location": "Byron Bay, NSW",
            "rv_type": "Caravan",
            "hire_types": ["Deliver", "Drive"],
            "max_people": 4,
            "images": ["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD"],
            "amenities": "Kitchen, bathroom, air conditioning"
        }
        
        success, data, status = await self.make_request("POST", "/listings", listing_data, headers)
        if success and (data.get("id") or data.get("_id")):
            self.test_listing_id = data.get("id") or data.get("_id")
            self.result.success("Create listing with owner token")
            
            # Verify listing details
            owner_id = data.get("owner_id")
            user_id = self.owner_user.get("id") or self.owner_user.get("_id")
            if (data.get("title") == listing_data["title"] and 
                data.get("price_per_day") == listing_data["price_per_day"] and
                owner_id == user_id):
                self.result.success("Listing data integrity")
            else:
                self.result.failure("Listing data integrity", f"Returned data doesn't match input. Owner: {owner_id} vs {user_id}")
        else:
            self.result.failure("Create listing with owner token", f"Status {status}: {data}")
            return False
            
        # Test 2: Get all listings
        success, data, status = await self.make_request("GET", "/listings")
        if success and isinstance(data, list) and len(data) >= 1:
            self.result.success("Get all listings")
            # Verify our listing is in the results
            found = any((listing.get("id") or listing.get("_id")) == self.test_listing_id for listing in data)
            if found:
                self.result.success("Created listing appears in all listings")
            else:
                self.result.failure("Created listing appears in all listings", "Listing not found in results")
        else:
            self.result.failure("Get all listings", f"Status {status}: {data}")
            
        # Test 3: Get specific listing by ID
        success, data, status = await self.make_request("GET", f"/listings/{self.test_listing_id}")
        if success and (data.get("id") or data.get("_id")) == self.test_listing_id:
            self.result.success("Get listing by ID")
        else:
            self.result.failure("Get listing by ID", f"Status {status}: {data}")
            
        # Test 4: Get owner's listings
        success, data, status = await self.make_request("GET", "/listings/my-listings", headers=headers)
        if success and isinstance(data, list):
            found = any((listing.get("id") or listing.get("_id")) == self.test_listing_id for listing in data)
            if found:
                self.result.success("Get owner's listings")
            else:
                self.result.failure("Get owner's listings", "Created listing not found in owner's listings")
        else:
            self.result.failure("Get owner's listings", f"Status {status}: {data}")
            
        # Test 5: Update the listing
        update_data = {
            "title": "Updated Luxury Caravan in Byron Bay",
            "price_per_day": 175.0,
            "amenities": "Kitchen, bathroom, air conditioning, WiFi"
        }
        
        success, data, status = await self.make_request("PUT", f"/listings/{self.test_listing_id}", update_data, headers)
        if success and data.get("title") == update_data["title"] and data.get("price_per_day") == update_data["price_per_day"]:
            self.result.success("Update listing")
        else:
            self.result.failure("Update listing", f"Status {status}: {data}")
            
        # Test 6: Test that hirer cannot create listings
        hirer_headers = self.get_auth_header(self.hirer_token)
        success, data, status = await self.make_request("POST", "/listings", listing_data, hirer_headers)
        if not success and status == 403:
            self.result.success("Hirer cannot create listings")
        else:
            self.result.failure("Hirer cannot create listings", f"Should return 403, got {status}")
            
        # Test 7: Test that hirer cannot update owner's listing
        success, data, status = await self.make_request("PUT", f"/listings/{self.test_listing_id}", update_data, hirer_headers)
        if not success and status == 403:
            self.result.success("Hirer cannot update owner's listing")
        else:
            self.result.failure("Hirer cannot update owner's listing", f"Should return 403, got {status}")
            
        # Test 8: Invalid ObjectId handling
        success, data, status = await self.make_request("GET", "/listings/invalid_id")
        if not success and status == 400:
            self.result.success("Invalid listing ID rejection")
        else:
            self.result.failure("Invalid listing ID rejection", f"Should return 400, got {status}")
            
        return True
        
    async def test_search_and_filter(self):
        """Test Flow 3: Search and Filter"""
        print("\n🔍 Testing Search and Filter Flow...")
        
        if not self.owner_token:
            self.result.failure("Search tests", "Owner token not available")
            return False
            
        headers = self.get_auth_header(self.owner_token)
        
        # Create additional test listings for filtering
        test_listings = [
            {
                "title": "Budget Campervan in Melbourne",
                "description": "Affordable option for city exploration",
                "price_per_day": 80.0,
                "location": "Melbourne, VIC",
                "rv_type": "Campervan",
                "hire_types": ["Drive"],
                "max_people": 2,
                "images": [],
                "amenities": "Basic kitchen"
            },
            {
                "title": "Family Expander in Perth",
                "description": "Great for large families",
                "price_per_day": 200.0,
                "location": "Perth, WA",
                "rv_type": "Expander",
                "hire_types": ["Tow", "Deliver"],
                "max_people": 6,
                "images": [],
                "amenities": "Full kitchen, bunk beds"
            }
        ]
        
        created_listing_ids = []
        for listing in test_listings:
            success, data, status = await self.make_request("POST", "/listings", listing, headers)
            if success and data.get("id"):
                created_listing_ids.append(data["id"])
                
        # Test 1: Search with location filter
        search_data = {"location": "Byron Bay"}
        success, data, status = await self.make_request("POST", "/listings/search", search_data)
        if success and isinstance(data, list):
            found_byron_bay = any("Byron Bay" in listing.get("location", "") for listing in data)
            if found_byron_bay:
                self.result.success("Location filter search")
            else:
                self.result.failure("Location filter search", "Byron Bay listing not found")
        else:
            self.result.failure("Location filter search", f"Status {status}: {data}")
            
        # Test 2: Search with RV type filter
        search_data = {"rv_type": "Campervan"}
        success, data, status = await self.make_request("POST", "/listings/search", search_data)
        if success and isinstance(data, list):
            all_campervans = all(listing.get("rv_type") == "Campervan" for listing in data if data)
            if all_campervans or len(data) == 0:  # Empty result is also valid
                self.result.success("RV type filter search")
            else:
                self.result.failure("RV type filter search", "Non-campervan results found")
        else:
            self.result.failure("RV type filter search", f"Status {status}: {data}")
            
        # Test 3: Search with price range filter
        search_data = {"min_price": 100, "max_price": 180}
        success, data, status = await self.make_request("POST", "/listings/search", search_data)
        if success and isinstance(data, list):
            price_in_range = all(100 <= listing.get("price_per_day", 0) <= 180 for listing in data if data)
            if price_in_range or len(data) == 0:
                self.result.success("Price range filter search")
            else:
                self.result.failure("Price range filter search", "Prices outside range found")
        else:
            self.result.failure("Price range filter search", f"Status {status}: {data}")
            
        # Test 4: Search with number of people filter
        search_data = {"num_people": 3}
        success, data, status = await self.make_request("POST", "/listings/search", search_data)
        if success and isinstance(data, list):
            can_accommodate = all(listing.get("max_people", 0) >= 3 for listing in data if data)
            if can_accommodate or len(data) == 0:
                self.result.success("Number of people filter search")
            else:
                self.result.failure("Number of people filter search", "Listings with insufficient capacity found")
        else:
            self.result.failure("Number of people filter search", f"Status {status}: {data}")
            
        # Test 5: Search with hire types filter
        search_data = {"hire_types": ["Drive"]}
        success, data, status = await self.make_request("POST", "/listings/search", search_data)
        if success and isinstance(data, list):
            has_drive_option = all("Drive" in listing.get("hire_types", []) for listing in data if data)
            if has_drive_option or len(data) == 0:
                self.result.success("Hire types filter search")
            else:
                self.result.failure("Hire types filter search", "Listings without Drive option found")
        else:
            self.result.failure("Hire types filter search", f"Status {status}: {data}")
            
        # Test 6: Combined filters
        search_data = {
            "location": "Melbourne",
            "rv_type": "Campervan",
            "max_price": 100
        }
        success, data, status = await self.make_request("POST", "/listings/search", search_data)
        if success and isinstance(data, list):
            self.result.success("Combined filters search")
        else:
            self.result.failure("Combined filters search", f"Status {status}: {data}")
            
        return True
        
    async def test_booking_system(self):
        """Test Flow 4: Booking System"""
        print("\n📅 Testing Booking System Flow...")
        
        if not self.hirer_token or not self.test_listing_id:
            self.result.failure("Booking tests", "Hirer token or test listing not available")
            return False
            
        hirer_headers = self.get_auth_header(self.hirer_token)
        owner_headers = self.get_auth_header(self.owner_token)
        
        # Test 1: Create a booking
        booking_data = {
            "listing_id": self.test_listing_id,
            "start_date": "2026-08-01",
            "end_date": "2026-08-05",
            "num_people": 2
        }
        
        success, data, status = await self.make_request("POST", "/bookings", booking_data, hirer_headers)
        if success and (data.get("id") or data.get("_id")):
            self.test_booking_id = data.get("id") or data.get("_id")
            
            # Test 2: Verify total_price calculation (5 days * 175.0)
            expected_total = 5 * 175.0  # Updated price from earlier test
            if abs(data.get("total_price", 0) - expected_total) < 0.01:
                self.result.success("Booking creation and price calculation")
            else:
                self.result.failure("Booking price calculation", f"Expected {expected_total}, got {data.get('total_price')}")
                self.result.success("Booking creation")
        else:
            self.result.failure("Booking creation", f"Status {status}: {data}")
            return False
            
        # Test 3: Get hirer's bookings
        success, data, status = await self.make_request("GET", "/bookings/my-bookings", headers=hirer_headers)
        if success and isinstance(data, list):
            found_booking = any((booking.get("id") or booking.get("_id")) == self.test_booking_id for booking in data)
            if found_booking:
                self.result.success("Get hirer's bookings")
            else:
                self.result.failure("Get hirer's bookings", "Created booking not found in hirer's bookings")
        else:
            self.result.failure("Get hirer's bookings", f"Status {status}: {data}")
            
        # Test 4: Get owner's rental requests
        success, data, status = await self.make_request("GET", "/bookings/my-rentals", headers=owner_headers)
        if success and isinstance(data, list):
            found_booking = any((booking.get("id") or booking.get("_id")) == self.test_booking_id for booking in data)
            if found_booking:
                self.result.success("Get owner's rental requests")
            else:
                self.result.failure("Get owner's rental requests", "Booking not found in owner's rentals")
        else:
            self.result.failure("Get owner's rental requests", f"Status {status}: {data}")
            
        # Test 5: Owner updates booking status to confirmed
        update_data = {"status": "confirmed"}
        success, data, status = await self.make_request("PUT", f"/bookings/{self.test_booking_id}", update_data, owner_headers)
        if success and data.get("status") == "confirmed":
            self.result.success("Owner confirms booking")
        else:
            self.result.failure("Owner confirms booking", f"Status {status}: {data}")
            
        # Test 6: Try to create overlapping booking
        overlapping_booking = {
            "listing_id": self.test_listing_id,
            "start_date": "2026-08-03",
            "end_date": "2026-08-07",
            "num_people": 2
        }
        
        success, data, status = await self.make_request("POST", "/bookings", overlapping_booking, hirer_headers)
        if not success and status == 400 and "not available" in data.get("detail", "").lower():
            self.result.success("Overlapping booking rejection")
        else:
            self.result.failure("Overlapping booking rejection", f"Should prevent overlap, got {status}: {data}")
            
        # Test 7: Test that owner cannot create bookings
        success, data, status = await self.make_request("POST", "/bookings", booking_data, owner_headers)
        if not success and status == 403:
            self.result.success("Owner cannot create bookings")
        else:
            self.result.failure("Owner cannot create bookings", f"Should return 403, got {status}")
            
        # Test 8: Get specific booking
        success, data, status = await self.make_request("GET", f"/bookings/{self.test_booking_id}", headers=hirer_headers)
        if success and (data.get("id") or data.get("_id")) == self.test_booking_id:
            self.result.success("Get booking by ID (hirer)")
        else:
            self.result.failure("Get booking by ID (hirer)", f"Status {status}: {data}")
            
        # Test 9: Owner can also view the booking
        success, data, status = await self.make_request("GET", f"/bookings/{self.test_booking_id}", headers=owner_headers)
        if success and (data.get("id") or data.get("_id")) == self.test_booking_id:
            self.result.success("Get booking by ID (owner)")
        else:
            self.result.failure("Get booking by ID (owner)", f"Status {status}: {data}")
            
        return True
        
    async def test_authorization_and_edge_cases(self):
        """Test Flow 5: Authorization & Edge Cases"""
        print("\n🛡️ Testing Authorization & Edge Cases...")
        
        # Test 1: Endpoints require authentication
        unauth_endpoints = [
            ("GET", "/auth/me"),
            ("POST", "/listings"),
            ("GET", "/listings/my-listings"),
            ("POST", "/bookings"),
            ("GET", "/bookings/my-bookings")
        ]
        
        for method, endpoint in unauth_endpoints:
            success, data, status = await self.make_request(method, endpoint)
            if not success and status in [401, 403]:  # Accept both 401 and 403 as valid unauthorized responses
                self.result.success(f"Unauthorized access blocked: {method} {endpoint}")
            else:
                self.result.failure(f"Unauthorized access blocked: {method} {endpoint}", f"Should return 401 or 403, got {status}")
                
        # Test 2: Invalid ObjectId handling for bookings
        if self.hirer_token:
            headers = self.get_auth_header(self.hirer_token)
            success, data, status = await self.make_request("GET", "/bookings/invalid_id", headers=headers)
            if not success and status == 400:
                self.result.success("Invalid booking ID rejection")
            else:
                self.result.failure("Invalid booking ID rejection", f"Should return 400, got {status}")
                
        # Test 3: Non-existent resource handling
        if self.owner_token:
            headers = self.get_auth_header(self.owner_token)
            # Use a valid ObjectId format that doesn't exist
            fake_id = "507f1f77bcf86cd799439011"
            success, data, status = await self.make_request("GET", f"/listings/{fake_id}")
            if not success and status == 404:
                self.result.success("Non-existent listing returns 404")
            else:
                self.result.failure("Non-existent listing returns 404", f"Should return 404, got {status}")
                
        # Test 4: Missing required fields
        if self.owner_token:
            headers = self.get_auth_header(self.owner_token)
            incomplete_listing = {
                "title": "Incomplete Listing",
                # Missing required fields
            }
            success, data, status = await self.make_request("POST", "/listings", incomplete_listing, headers)
            if not success and status == 422:  # FastAPI validation error
                self.result.success("Missing required fields validation")
            else:
                self.result.failure("Missing required fields validation", f"Should return 422, got {status}")
                
        return True
        
    async def run_all_tests(self):
        """Run the complete test suite"""
        print("🚀 Starting Caravan Rental Marketplace Backend API Tests")
        print(f"📡 Testing against: {BASE_URL}")
        
        try:
            # Run all test flows
            await self.test_health_check()
            
            if await self.test_authentication_flow():
                await self.test_listing_management()
                await self.test_search_and_filter()
                await self.test_booking_system()
                
            await self.test_authorization_and_edge_cases()
            
        except Exception as e:
            self.result.failure("Test execution", f"Unexpected error: {str(e)}")
            
        return self.result.summary()

async def main():
    """Main test runner"""
    print("Caravan Rental Marketplace - Backend API Test Suite")
    print("=" * 60)
    
    async with CaravanTestSuite() as test_suite:
        success = await test_suite.run_all_tests()
        
    if not success:
        sys.exit(1)
    else:
        print("\n🎉 All tests completed successfully!")

if __name__ == "__main__":
    asyncio.run(main())