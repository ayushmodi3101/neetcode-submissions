class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
          unordered_map<string,vector<string>>map;
          for (auto s : strs)
          {
            string key ="";
            vector<int>freq(26,0);
            for (auto ch : s)
            freq[ch - 'a']++;
            for (int i=0;i<26;i++)
            {
                key.push_back(freq[i]);
                key.push_back('#');
            }
            map[key].push_back(s);
          }
          vector<vector<string>>anagrams;
          for(auto it : map)
          anagrams.push_back(it.second);
          return anagrams;
    }
};
