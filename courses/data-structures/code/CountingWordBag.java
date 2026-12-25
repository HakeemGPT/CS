import java.util.Arrays;

/** A bag that writes down each different word once, with its number of copies. */
public class CountingWordBag implements WordBag {
    private String[] words = new String[4];
    private int[] copies = new int[4];      // copies[i] belongs to words[i]
    private int different = 0;              // how many places are in use
    private int size = 0;                   // all copies together

    /** Returns the place of word, or -1 if it is not there. */
    private int find(String word) {
        for (int i = 0; i < different; i++) {
            if (words[i].equals(word)) {
                return i;
            }
        }
        return -1;
    }

    @Override
    public void add(String word) {
        int i = find(word);
        if (i == -1) {                      // a new word: give it a place
            if (different == words.length) {
                words = Arrays.copyOf(words, 2 * words.length);
                copies = Arrays.copyOf(copies, 2 * copies.length);
            }
            i = different;
            words[i] = word;
            copies[i] = 0;
            different++;
        }
        copies[i]++;
        size++;
    }

    @Override
    public boolean remove(String word) {
        int i = find(word);
        if (i == -1) {
            return false;
        }
        copies[i]--;
        size--;
        if (copies[i] == 0) {               // the last copy is gone: free the place
            different--;
            words[i] = words[different];
            copies[i] = copies[different];
            words[different] = null;
        }
        return true;
    }

    @Override
    public int count(String word) {
        int i = find(word);
        return (i == -1) ? 0 : copies[i];
    }

    @Override
    public int size() {
        return size;
    }
}
