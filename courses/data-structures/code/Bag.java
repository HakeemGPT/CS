/** A bag of items of type T: no order, and copies are allowed. */
public interface Bag<T> {

    /** Puts one copy of item into the bag. The item must not be null. */
    void add(T item);

    /** Takes one copy of item out and returns true.
        If there is none, returns false and changes nothing. */
    boolean remove(T item);

    /** Returns how many copies of item are in the bag; 0 if there are none. */
    int count(T item);

    /** Returns how many items are in the bag, copies included. */
    int size();
}
