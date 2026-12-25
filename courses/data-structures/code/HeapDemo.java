import java.util.NoSuchElementException;

/** Shows the array of a heap after every call, then uses it for the waiting room of Lesson 9.1. */
public class HeapDemo {
    public static void main(String[] args) {
        MinHeap<Integer> heap = new MinHeap<>();
        int[] values = {8, 5, 9, 3, 7, 2};
        for (int value : values) {
            heap.add(value);
            System.out.println("add " + value + ":  " + heap);
        }
        while (!heap.isEmpty()) {
            int min = heap.removeMin();
            System.out.println("took " + min + ": " + heap);
        }
        try {
            heap.removeMin();
        } catch (NoSuchElementException e) {
            System.out.println("Error: " + e.getMessage());
        }
        EmergencyDemo.serve(new MinHeap<>());
    }
}
