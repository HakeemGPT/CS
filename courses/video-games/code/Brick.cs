using UnityEngine;

// Build step 13: a block that drops when the player lands on it, then rises back to where it was.
// Attach this script to the block. It needs a Rigidbody 2D (Body Type: Kinematic) and a Box Collider 2D.
// The file must be called Brick.cs.
public class Brick : MonoBehaviour
{
    private Rigidbody2D rb;
    private Vector2 initialPosition;     // where the block starts
    private bool dropping;               // true from the moment the player lands until the block is back
    private bool platformMovingBack;     // true while the block rises back

    void Start()
    {
        rb = GetComponent<Rigidbody2D>();
        initialPosition = transform.position;
    }

    void Update()
    {
        if (platformMovingBack)
        {
            transform.position = Vector2.MoveTowards(transform.position, initialPosition, 20f * Time.deltaTime);

            if ((Vector2)transform.position == initialPosition)   // back home: ready to drop again
            {
                platformMovingBack = false;
                dropping = false;
            }
        }
    }

    void OnCollisionEnter2D(Collision2D col)
    {
        if (col.gameObject.name == "Player" && !dropping)
        {
            dropping = true;
            Invoke("DropPlatform", 0.5f);   // wait half a second, then drop
        }
    }

    void DropPlatform()
    {
        rb.bodyType = RigidbodyType2D.Dynamic;   // gravity now pulls the block down
        Invoke("GetPlatformBack", 1f);           // after one second, bring it back
    }

    void GetPlatformBack()
    {
        rb.linearVelocity = Vector2.zero;
        rb.bodyType = RigidbodyType2D.Kinematic;  // gravity no longer acts on it
        platformMovingBack = true;
    }
}
