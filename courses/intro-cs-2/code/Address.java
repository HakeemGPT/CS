/**
   A street address. Student objects contain one.
*/
public class Address
{
   private String street;
   private String city;

   public Address(String street, String city)
   {
      this.street = street;      // this.street is the field,
      this.city = city;          // street is the parameter
   }

   /** Copy constructor. */
   public Address(Address other)
   {
      this(other.street, other.city);   // Calls the constructor above
   }

   public void setCity(String city)
   {
      this.city = city;
   }

   public String toString()
   {
      return street + ", " + city;
   }
}
