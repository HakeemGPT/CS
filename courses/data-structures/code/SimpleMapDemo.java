/** Uses both hash tables through the same interface. */
public class SimpleMapDemo {

    public static void tryOut(SimpleMap<Integer, String> patients) {
        int[] numbers = {27, 14, 37, 20, 9};
        String[] names = {"Amal", "Basel", "Dana", "Hadi", "Lina"};
        for (int i = 0; i < numbers.length; i++) {
            patients.put(numbers[i], names[i]);
        }
        System.out.println("20 is " + patients.get(20) + ", 21 is " + patients.get(21));
        System.out.println("put 20 again: old value " + patients.put(20, "Omar"));
        System.out.println("remove 14: " + patients.remove(14)
                + ", once more: " + patients.remove(14));
        System.out.println("20 is " + patients.get(20) + ", size " + patients.size());
    }

    public static void main(String[] args) {
        System.out.println("ChainedMap");
        tryOut(new ChainedMap<>());
        System.out.println("ProbingMap");
        tryOut(new ProbingMap<>());
    }
}
