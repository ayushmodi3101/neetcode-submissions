class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        vector<int> ans;
        int start = 0, end = nums.size() - 1; // Start from 0-based indices
        while (start < end) {
            if (nums[start] + nums[end] == target) {
                // Add 1 to the indices for 1-based result
                ans.push_back(start + 1);
                ans.push_back(end + 1);
                return ans;
            } else if (nums[start] + nums[end] < target) {
                start++;
            } else {
                end--;
            }
        }
        return {};
    }
};