class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Step 1: store (value, original_index)
        v = []
        for i in range(len(nums)):
            v.append((nums[i], i))

        # Step 2: sort by value
        v.sort()

        # Step 3: two pointers
        left = 0
        right = len(v) - 1

        while left < right:
            s = v[left][0] + v[right][0]

            if s == target:
                res = [v[left][1], v[right][1]]
                res.sort()   # keep same behavior as C++
                return res
            elif s < target:
                left += 1
            else:
                right -= 1

        return []
