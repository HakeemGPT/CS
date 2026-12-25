/**
   A student HAS an address: an example of aggregation.
   The class protects its Address field by copying it
   on the way in and on the way out.
*/
public class Student
{
   private String name;
   private Address home;            // A field that is an object

   public Student(String name, Address home)
   {
      this.name = name;
      this.home = new Address(home);   // Deep copy, not this.home = home
   }

   /** Name only: still gives home an object, never null. */
   public Student(String name)
   {
      this(name, new Address("Unknown", "Unknown"));
   }

   /** Returns a copy, so callers cannot change our field. */
   public Address getAddress()
   {
      return new Address(home);
   }

   public String toString()
   {
      return name + " lives at " + home;   // Calls home.toString()
   }
}
