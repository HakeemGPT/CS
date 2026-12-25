import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

/** Counts how often each word occurs in a text. */
public class WordCount {

    /** Returns a map from each word, in small letters, to the number of times it occurs. */
    public static Map<String, Integer> countWords(String text) {
        Map<String, Integer> counts = new HashMap<>();
        for (String word : text.toLowerCase().split("[^a-z]+")) {
            if (!word.isEmpty()) {
                counts.put(word, counts.getOrDefault(word, 0) + 1);
            }
        }
        return counts;
    }

    /** Returns the word with the largest number, or null if the map is empty. */
    public static String mostFrequent(Map<String, Integer> counts) {
        String best = null;
        int bestCount = 0;
        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            if (entry.getValue() > bestCount) {
                best = entry.getKey();
                bestCount = entry.getValue();
            }
        }
        return best;
    }

    public static void main(String[] args) {
        String text = "The bus from Hebron is late. The bus to Nablus is full, "
                + "so the driver waits.";
        Map<String, Integer> counts = countWords(text);
        System.out.println("Different words: " + counts.size());
        System.out.println("Most frequent: " + mostFrequent(counts));

        Map<String, Integer> sorted = new TreeMap<>(counts);    // the same entries, in order
        for (String word : sorted.keySet()) {
            System.out.println(word + " " + sorted.get(word));
        }
    }
}
