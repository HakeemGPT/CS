import java.util.Arrays;

/** A bag that writes down every word, one after another. */
public class ArrayWordBag implements WordBag {
    private String[] words = new String[4];
    private int size = 0;                   // words[0] to words[size - 1] are in use

    @Override
    public void add(String word) {
        if (size == words.length) {         // full: continue in an array twice as long
            words = Arrays.copyOf(words, 2 * words.length);
        }
        words[size] = word;
        size++;
    }

    @Override
    public boolean remove(String word) {
        for (int i = 0; i < size; i++) {
            if (words[i].equals(word)) {
                size--;
                words[i] = words[size];     // the last word fills the gap
                words[size] = null;
                return true;
            }
        }
        return false;
    }

    @Override
    public int count(String word) {
        int copies = 0;
        for (int i = 0; i < size; i++) {
            if (words[i].equals(word)) {
                copies++;
            }
        }
        return copies;
    }

    @Override
    public int size() {
        return size;
    }
}
