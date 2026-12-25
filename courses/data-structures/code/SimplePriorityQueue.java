/** A collection from which the smallest item always comes out first.
    Items are compared with compareTo. An item must not be null.
    If several items are equally small, any one of them may come out first. */
public interface SimplePriorityQueue<T> {

    /** Puts item into the collection. Equal items may be in it several times. */
    void add(T item);

    /** Returns a smallest item and leaves it where it is.
        Throws java.util.NoSuchElementException if the collection is empty. */
    T peekMin();

    /** Takes a smallest item out and returns it.
        Throws java.util.NoSuchElementException if the collection is empty. */
    T removeMin();

    /** Returns true if there is no item. */
    boolean isEmpty();

    /** Returns how many items there are, equal ones included. */
    int size();
}
