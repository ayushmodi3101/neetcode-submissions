class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n=nums.size();
        vector<int>left(n,1);
        vector<int>right(n,1);
        vector<int>res(n);
        int i;
        for (i=1;i<n;i++) left[i]=left[i-1]*nums[i-1];
        for (i=n-2;i>=0;i--) right[i]=right[i+1]*nums[i+1];
        for (i=0;i<n;i++)res[i]=left[i]*right[i];
        return res;
    }
};