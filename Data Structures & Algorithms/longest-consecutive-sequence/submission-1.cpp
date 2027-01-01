class Solution {
public:
   int longestConsecutive(vector<int>& nums) {
    unordered_set<int> s(nums.begin(), nums.end()); //making it unique
    int longest = 0;

    for (int num : s) {
        if (!s.count(num - 1)) { // start of sequence
            int current = num;
            int length = 1;
            while (s.count(current + 1)) {
                current++;
                length++;
            }
            longest = max(longest, length);
        }
    }
    return longest;
}

};