import java.util.Arrays;

/** Sorts students by mark, and shows what happens to students with equal marks. */
public class StabilityDemo {

    /** A student. Two students are compared by their marks only. */
    static class Student implements Comparable<Student> {
        private final String name;
        private final int mark;

        Student(String name, int mark) {
            this.name = name;
            this.mark = mark;
        }

        @Override
        public int compareTo(Student other) {
            return Integer.compare(mark, other.mark);
        }

        @Override
        public String toString() {
            return name + " " + mark;
        }
    }

    public static void main(String[] args) {
        Student[] byName = {
            new Student("Amal", 85), new Student("Basel", 70), new Student("Dana", 85),
            new Student("Hadi", 70), new Student("Lina", 60)
        };

        Student[] first = byName.clone();
        SimpleSorts.insertionSort(first);
        System.out.println("Insertion: " + Arrays.toString(first));

        Student[] second = byName.clone();
        SimpleSorts.selectionSort(second);
        System.out.println("Selection: " + Arrays.toString(second));
    }
}
