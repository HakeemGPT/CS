import java.util.NoSuchElementException;

/** A queue made of linked nodes, with references to both ends. */
public class LinkedQueue<T> implements SimpleQueue<T> {

    private static class Node<T> {
        private T item;
        private Node<T> next = null;        // the node behind this one, or null

        Node(T item) {
            this.item = item;
        }
    }

    private Node<T> front = null;           // both are null when the queue is empty
    private Node<T> back = null;
    private int size = 0;

    @Override
    public void enqueue(T item) {
        Node<T> node = new Node<>(item);
        if (back == null) {                 // empty: the new node is the first as well
            front = node;
        } else {
            back.next = node;               // the old last node now has one behind it
        }
        back = node;
        size++;
    }

    @Override
    public T dequeue() {
        if (isEmpty()) {
            throw new NoSuchElementException("dequeue on an empty queue");
        }
        T item = front.item;
        front = front.next;
        if (front == null) {                // that was the last one
            back = null;
        }
        size--;
        return item;
    }

    @Override
    public T peek() {
        if (isEmpty()) {
            throw new NoSuchElementException("peek on an empty queue");
        }
        return front.item;
    }

    @Override
    public boolean isEmpty() {
        return front == null;
    }

    @Override
    public int size() {
        return size;
    }
}
