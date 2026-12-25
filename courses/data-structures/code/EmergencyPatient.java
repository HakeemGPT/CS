/** A patient in the waiting room. "Smaller" means "is treated earlier". */
public class EmergencyPatient implements Comparable<EmergencyPatient> {
    private final String name;
    private final int urgency;      // 1 is the most urgent, 5 the least
    private final int arrival;      // 1 for the first patient of the day, then 2, 3, ...

    public EmergencyPatient(String name, int urgency, int arrival) {
        this.name = name;
        this.urgency = urgency;
        this.arrival = arrival;
    }

    @Override
    public int compareTo(EmergencyPatient other) {
        if (urgency != other.urgency) {
            return Integer.compare(urgency, other.urgency);
        }
        return Integer.compare(arrival, other.arrival);     // a tie: the earlier one first
    }

    @Override
    public String toString() {
        return name + " (" + urgency + ")";
    }
}
