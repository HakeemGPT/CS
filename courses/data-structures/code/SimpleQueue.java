/** A queue: items join at the back and leave from the front. */
public interface SimpleQueue<T> {

    /** Puts item at the back of the queue. The item must not be null. */
    void enqueue(T item);

    /** Takes the item at the front out of the queue and returns it.
        Throws NoSuchElementException if the queue is empty. */
    T dequeue();

    /** Returns the item at the front and leaves it where it is.
        Throws NoSuchElementException if the queue is empty. */
    T peek();

    /** Returns true if nobody is waiting. */
    boolean isEmpty();

    /** Returns how many items are in the queue. */
    int size();
}
