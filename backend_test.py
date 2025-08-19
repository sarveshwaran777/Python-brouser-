import requests
import sys
import json
from datetime import datetime, timedelta

class FinancialCoachAPITester:
    def __init__(self, base_url="https://finance-buddy-ai.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.user_id = None
        self.transaction_id = None
        self.goal_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, params=params)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2, default=str)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_create_user(self):
        """Test user creation"""
        user_data = {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "+91 9876543210",
            "monthly_income": 75000.0,
            "occupation": "Software Engineer"
        }
        
        success, response = self.run_test(
            "Create User",
            "POST",
            "users",
            200,
            data=user_data
        )
        
        if success and 'id' in response:
            self.user_id = response['id']
            print(f"   Created user with ID: {self.user_id}")
            return True
        return False

    def test_get_user(self):
        """Test getting a specific user"""
        if not self.user_id:
            print("❌ Skipping get user test - no user ID available")
            return False
            
        success, response = self.run_test(
            "Get User by ID",
            "GET",
            f"users/{self.user_id}",
            200
        )
        return success

    def test_get_all_users(self):
        """Test getting all users"""
        success, response = self.run_test(
            "Get All Users",
            "GET",
            "users",
            200
        )
        return success

    def test_create_transaction(self):
        """Test creating a transaction"""
        if not self.user_id:
            print("❌ Skipping transaction test - no user ID available")
            return False
            
        transaction_data = {
            "user_id": self.user_id,
            "amount": 5000.0,
            "category": "Salary",
            "description": "Monthly salary",
            "transaction_type": "income"
        }
        
        success, response = self.run_test(
            "Create Income Transaction",
            "POST",
            "transactions",
            200,
            data=transaction_data
        )
        
        if success and 'id' in response:
            self.transaction_id = response['id']
            print(f"   Created transaction with ID: {self.transaction_id}")
        
        # Create an expense transaction too
        expense_data = {
            "user_id": self.user_id,
            "amount": 1500.0,
            "category": "Food",
            "description": "Groceries",
            "transaction_type": "expense"
        }
        
        success2, response2 = self.run_test(
            "Create Expense Transaction",
            "POST",
            "transactions",
            200,
            data=expense_data
        )
        
        return success and success2

    def test_get_user_transactions(self):
        """Test getting user transactions"""
        if not self.user_id:
            print("❌ Skipping get transactions test - no user ID available")
            return False
            
        success, response = self.run_test(
            "Get User Transactions",
            "GET",
            f"transactions/{self.user_id}",
            200
        )
        return success

    def test_create_goal(self):
        """Test creating a financial goal"""
        if not self.user_id:
            print("❌ Skipping goal test - no user ID available")
            return False
            
        target_date = (datetime.now() + timedelta(days=365)).isoformat()
        goal_data = {
            "user_id": self.user_id,
            "title": "Emergency Fund",
            "target_amount": 100000.0,
            "target_date": target_date,
            "category": "Savings"
        }
        
        success, response = self.run_test(
            "Create Financial Goal",
            "POST",
            "goals",
            200,
            data=goal_data
        )
        
        if success and 'id' in response:
            self.goal_id = response['id']
            print(f"   Created goal with ID: {self.goal_id}")
            return True
        return False

    def test_get_user_goals(self):
        """Test getting user goals"""
        if not self.user_id:
            print("❌ Skipping get goals test - no user ID available")
            return False
            
        success, response = self.run_test(
            "Get User Goals",
            "GET",
            f"goals/{self.user_id}",
            200
        )
        return success

    def test_update_goal_progress(self):
        """Test updating goal progress"""
        if not self.goal_id:
            print("❌ Skipping goal update test - no goal ID available")
            return False
            
        success, response = self.run_test(
            "Update Goal Progress",
            "PUT",
            f"goals/{self.goal_id}/update",
            200,
            params={"amount": 5000.0}
        )
        return success

    def test_financial_analysis(self):
        """Test financial analysis endpoint"""
        if not self.user_id:
            print("❌ Skipping analysis test - no user ID available")
            return False
            
        success, response = self.run_test(
            "Get Financial Analysis",
            "GET",
            f"analysis/{self.user_id}",
            200
        )
        return success

    def test_ai_coaching_chat(self):
        """Test AI coaching chat"""
        if not self.user_id:
            print("❌ Skipping coaching test - no user ID available")
            return False
            
        chat_data = {
            "user_id": self.user_id,
            "message": "How can I improve my savings rate?"
        }
        
        success, response = self.run_test(
            "AI Coaching Chat",
            "POST",
            "coaching/chat",
            200,
            data=chat_data
        )
        
        if success:
            print("   ⏳ Waiting for AI response...")
            # Check if we got a proper response
            if 'response' in response and response['response']:
                print(f"   AI Response: {response['response'][:100]}...")
                return True
            else:
                print("   ❌ No AI response received")
                return False
        return False

    def test_coaching_history(self):
        """Test getting coaching history"""
        if not self.user_id:
            print("❌ Skipping coaching history test - no user ID available")
            return False
            
        success, response = self.run_test(
            "Get Coaching History",
            "GET",
            f"coaching/history/{self.user_id}",
            200
        )
        return success

    def test_delete_transaction(self):
        """Test deleting a transaction"""
        if not self.transaction_id:
            print("❌ Skipping delete transaction test - no transaction ID available")
            return False
            
        success, response = self.run_test(
            "Delete Transaction",
            "DELETE",
            f"transactions/{self.transaction_id}",
            200
        )
        return success

def main():
    print("🚀 Starting Financial Coach AI Backend API Tests")
    print("=" * 60)
    
    tester = FinancialCoachAPITester()
    
    # Run all tests in sequence
    tests = [
        tester.test_root_endpoint,
        tester.test_create_user,
        tester.test_get_user,
        tester.test_get_all_users,
        tester.test_create_transaction,
        tester.test_get_user_transactions,
        tester.test_create_goal,
        tester.test_get_user_goals,
        tester.test_update_goal_progress,
        tester.test_financial_analysis,
        tester.test_ai_coaching_chat,
        tester.test_coaching_history,
        tester.test_delete_transaction
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 FINAL RESULTS:")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed / tester.tests_run * 100):.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())