import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/** What a HashSet needs from its elements. */
public class StudentSetDemo {

    /** Broken on purpose: equals without a matching hashCode. */
    static class BrokenStudent {
        private final int id;
        private final String name;

        BrokenStudent(int id, String name) {
            this.id = id;
            this.name = name;
        }

        @Override
        public boolean equals(Object other) {
            if (!(other instanceof BrokenStudent)) {
                return false;
            }
            BrokenStudent that = (BrokenStudent) other;
            return id == that.id && name.equals(that.name);
        }
    }

    /** The same class with both methods. */
    static class Student {
        private final int id;
        private final String name;

        Student(int id, String name) {
            this.id = id;
            this.name = name;
        }

        @Override
        public boolean equals(Object other) {
            if (!(other instanceof Student)) {
                return false;
            }
            Student that = (Student) other;
            return id == that.id && name.equals(that.name);
        }

        @Override
        public int hashCode() {
            return Objects.hash(id, name);  // the same fields as in equals
        }
    }

    public static void main(String[] args) {
        Set<BrokenStudent> broken = new HashSet<>();
        broken.add(new BrokenStudent(1204, "Amal"));
        broken.add(new BrokenStudent(1204, "Amal"));
        System.out.println("Broken: size " + broken.size() + ", contains "
                + broken.contains(new BrokenStudent(1204, "Amal")));

        Set<Student> students = new HashSet<>();
        students.add(new Student(1204, "Amal"));
        students.add(new Student(1204, "Amal"));
        System.out.println("Fixed: size " + students.size() + ", contains "
                + students.contains(new Student(1204, "Amal")));

        List<String> order = new ArrayList<>();
        order.add("tea");
        Set<List<String>> orders = new HashSet<>();
        orders.add(order);
        System.out.println("Order found: " + orders.contains(order));
        order.add("milk");                  // changes an element inside the set
        System.out.println("After the change: " + orders.contains(order)
                + ", size " + orders.size());
    }
}
