/** A bag of words: the order does not matter, and a word may be in it several times. */
public interface WordBag {

    /** Puts one copy of word into the bag. The word must not be null. */
    void add(String word);

    /** Takes one copy of word out and returns true.
        If there is none, returns false and changes nothing. */
    boolean remove(String word);

    /** Returns how many copies of word are in the bag; 0 if there are none. */
    int count(String word);

    /** Returns how many words are in the bag, copies included. */
    int size();
}
