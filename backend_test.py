#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta

class DreamVaultAPITester:
    def __init__(self, base_url="https://luciddreams-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f", Expected: {expected_status}"
                try:
                    error_data = response.json()
                    details += f", Response: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"message": "success"}
            return None

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return None

    def test_health_check(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        self.run_test("API Root", "GET", "", 200)
        self.run_test("Health Check", "GET", "health", 200)

    def test_user_registration(self):
        """Test user registration"""
        print("\n🔍 Testing User Registration...")
        
        # Test with provided credentials from review request
        user_data = {
            "email": "apktest@test.com",
            "password": "test123456",
            "name": "APK Tester"
        }
        
        response = self.run_test("User Registration", "POST", "auth/register", 200, user_data)
        
        if response and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        print("\n🔍 Testing User Login...")
        
        login_data = {
            "email": "apktest@test.com", 
            "password": "test123456"
        }
        
        response = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        
        if response and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   Login successful, token: {self.token[:20]}...")
            return True
        return False

    def test_auth_me(self):
        """Test getting current user info"""
        print("\n🔍 Testing Auth Me...")
        response = self.run_test("Get Current User", "GET", "auth/me", 200)
        return response is not None

    def test_dream_crud(self):
        """Test dream CRUD operations"""
        print("\n🔍 Testing Dream CRUD Operations...")
        
        # Create dream
        dream_data = {
            "title": "Flying Over Mountains",
            "description": "I was soaring above snow-capped peaks, feeling completely free and weightless. The view was breathtaking.",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "theme": "Flying",
            "is_lucid": True,
            "tags": ["mountains", "freedom", "soaring"]
        }
        
        create_response = self.run_test("Create Dream", "POST", "dreams", 200, dream_data)
        
        if not create_response:
            return False
            
        dream_id = create_response.get('id')
        if not dream_id:
            self.log_test("Create Dream - Get ID", False, "No dream ID returned")
            return False
            
        print(f"   Created dream ID: {dream_id}")
        
        # Get all dreams
        self.run_test("Get All Dreams", "GET", "dreams", 200)
        
        # Get specific dream
        self.run_test("Get Dream by ID", "GET", f"dreams/{dream_id}", 200)
        
        # Update dream
        update_data = {
            "title": "Flying Over Mountains - Updated",
            "description": "Updated description with more details about the mystical experience.",
            "tags": ["mountains", "freedom", "soaring", "mystical"]
        }
        
        self.run_test("Update Dream", "PUT", f"dreams/{dream_id}", 200, update_data)
        
        # Test AI insight generation
        print("\n🔍 Testing AI Insight Generation...")
        insight_response = self.run_test("Generate AI Insight", "POST", f"dreams/{dream_id}/insight", 200)
        
        if insight_response:
            print(f"   AI Insight generated: {insight_response.get('insight', '')[:100]}...")
        
        # Delete dream
        self.run_test("Delete Dream", "DELETE", f"dreams/{dream_id}", 200)
        
        # Verify deletion
        self.run_test("Verify Dream Deleted", "GET", f"dreams/{dream_id}", 404)
        
        return True

    def test_stats_endpoint(self):
        """Test stats endpoint"""
        print("\n🔍 Testing Stats Endpoint...")
        response = self.run_test("Get User Stats", "GET", "stats", 200)
        
        if response:
            expected_fields = ['total_dreams', 'lucid_dreams', 'current_streak', 'longest_streak', 'themes_count', 'tags_count']
            for field in expected_fields:
                if field not in response:
                    self.log_test(f"Stats - {field} field", False, f"Missing field: {field}")
                else:
                    self.log_test(f"Stats - {field} field", True)
        
        return response is not None

    def test_calendar_endpoint(self):
        """Test calendar endpoint"""
        print("\n🔍 Testing Calendar Endpoint...")
        
        # Test current month
        current_date = datetime.now()
        year = current_date.year
        month = current_date.month
        
        response = self.run_test("Get Calendar Data (Current)", "GET", f"calendar/{year}/{month}", 200)
        
        if response:
            expected_fields = ['year', 'month', 'days']
            for field in expected_fields:
                if field not in response:
                    self.log_test(f"Calendar - {field} field", False, f"Missing field: {field}")
                else:
                    self.log_test(f"Calendar - {field} field", True)
        
        # Test specific calendar endpoint from review request
        response_2026 = self.run_test("Get Calendar 2026/1", "GET", "calendar/2026/1", 200)
        
        return response is not None and response_2026 is not None

    def test_profile_endpoints(self):
        """Test profile endpoints"""
        print("\n🔍 Testing Profile Endpoints...")
        
        # Get profile
        self.run_test("Get Profile", "GET", "profile", 200)
        
        # Update profile
        update_data = {
            "name": "Updated Dream Tester",
            "notification_time": "09:00",
            "streak_freeze": True
        }
        
        self.run_test("Update Profile", "PUT", "profile", 200, update_data)
        
        return True

    def test_error_handling(self):
        """Test error handling"""
        print("\n🔍 Testing Error Handling...")
        
        # Test invalid endpoints
        self.run_test("Invalid Endpoint", "GET", "invalid-endpoint", 404)
        
        # Test unauthorized access (without token)
        old_token = self.token
        self.token = None
        self.run_test("Unauthorized Access", "GET", "dreams", 401)
        self.token = old_token
        
        # Test invalid dream ID
        self.run_test("Invalid Dream ID", "GET", "dreams/invalid-id", 404)
        
        return True

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Dream Vault API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test health first
        self.test_health_check()
        
        # Try to login first, if that fails, register
        if not self.test_user_login():
            if not self.test_user_registration():
                print("❌ Failed to authenticate user, stopping tests")
                return False
        
        # Run authenticated tests
        self.test_auth_me()
        self.test_dream_crud()
        self.test_stats_endpoint()
        self.test_calendar_endpoint()
        self.test_profile_endpoints()
        self.test_error_handling()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = DreamVaultAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    results = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "success_rate": (tester.tests_passed/tester.tests_run)*100 if tester.tests_run > 0 else 0,
        "test_details": tester.test_results
    }
    
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())