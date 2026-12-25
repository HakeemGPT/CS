import java.io.Serializable;

/**
   A contact whose objects can be serialized.
*/
public class Contact implements Serializable
{
   private String name;
   private int extension;

   public Contact(String name, int extension)
   {
      this.name = name;
      this.extension = extension;
   }

   @Override
   public String toString()
   {
      return name + ", extension " + extension;
   }
}
