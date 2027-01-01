class Solution {
public:
    int trap(vector<int>& height) {

        int n = height.size();

        int maxheight = height[0];
        int index = 0;

        // Find tallest building
        for(int i = 1; i < n; i++)
        {
            if(height[i] > maxheight)
            {
                maxheight = height[i];
                index = i;
            }
        }

        int maxleft = 0;
        int maxright = 0;
        int water = 0;

        // Calculate water from left to tallest building
        for(int i = 0; i <= index; i++)
        {
            maxleft = max(maxleft, height[i]);

            water += min(maxleft, maxheight) - height[i];
        }

        // Calculate water from right to tallest building
        for(int i = n - 1; i >= index; i--)
        {
            maxright = max(maxright, height[i]);

            water += min(maxright, maxheight) - height[i];
        }

        // Tallest building gets counted in both loops.
        // Its contribution is zero, so no issue.

        return water;
    }
};