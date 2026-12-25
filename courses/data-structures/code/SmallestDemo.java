import java.util.Arrays;
import java.util.Collections;
import java.util.PriorityQueue;

/** Heapsort, and two ways of finding the k smallest numbers. */
public class SmallestDemo {

    /** Way 1: all numbers in one heap. Needs 0 <= k <= data.length. Returns them smallest first. */
    public static Integer[] withFullHeap(Integer[] data, int k) {
        MinHeap<Integer> heap = new MinHeap<>(data);
        Integer[] result = new Integer[k];
        for (int i = 0; i < k; i++) {
            result[i] = heap.removeMin();
        }
        return result;
    }

    /** Way 2: a heap that never holds more than k numbers, the largest on top. Needs k >= 1. */
    public static Integer[] withSmallHeap(Integer[] data, int k) {
        PriorityQueue<Integer> best = new PriorityQueue<>(Collections.reverseOrder());
        for (Integer x : data) {
            if (best.size() < k) {
                best.add(x);
            } else if (x.compareTo(best.peek()) < 0) {
                best.poll();                // the worst of the k best has to go
                best.add(x);
            }
        }
        Integer[] result = new Integer[best.size()];
        for (int i = result.length - 1; i >= 0; i--) {
            result[i] = best.poll();        // the largest comes out first, so fill from the end
        }
        return result;
    }

    public static void main(String[] args) {
        Integer[] data = {8, 3, 10, 5, 1, 7, 4};
        System.out.println(Arrays.toString(withFullHeap(data, 3)));
        System.out.println(Arrays.toString(withSmallHeap(data, 3)));
        HeapSorter.sort(data);
        System.out.println(Arrays.toString(data));
    }
}
