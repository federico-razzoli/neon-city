# Venue conversation XML

Edit the venue’s `neon-city/<venue-id>-conversations.xml` file to change what characters say. The [pub](neon-city/pub-conversations.xml) has passive dialogue, gifts, and a quest reward. The [hotel](neon-city/hotel-conversations.xml) has branching questions and choices unlocked by other characters. The [arcade](neon-city/arcade-conversations.xml) has purchases of stackable tokens.

## File structure

Use one `<conversations>` root. Its children are `<passive>` and `<interactive>` entries. Each needs an `id` unique within its kind. A passive introduction and its interactive follow-up can share an ID. The game selects and connects those entries in code.

This shortened pub example shows how one character’s line can unlock another character’s question.

```xml
<conversations>
  <passive id="lisa-pub">
    <line>SOMETIMES IT HURTS.</line>
    <line sets="PUB_STAFF_ROOM_NOISES">I THINK I'VE HEARD STRANGE NOISES FROM THE STAFF ROOM...</line>
  </passive>

  <interactive id="bartender" label="Talk to the bartender">
    <block id="greeting">
      <choice ask="ABOUT THE STAFF ROOM..." needs="PUB_STAFF_ROOM_NOISES">
        <line>THE STAFF ROOM IS A PRIVATE SPACE.</line>
        <line>IT HIDES NO SECRET, ANYWAY.</line>
      </choice>
      <choice ask="BYE!" ends="true">
        <line>SEE YOU LATER!</line>
      </choice>
    </block>
  </interactive>
</conversations>
```

Each `<line>` is one playback step. Two lines give the player two successive replies. A newline inside a single line keeps the text in the same step, as in the arcade price list. Leading and trailing whitespace is trimmed. Use XML escaping for literal `&` and `<` (`&amp;` and `&lt;`) and for a double quote inside a double-quoted attribute (`&quot;`).

## Blocks and choices

The interactive entry’s `label` names the conversation for accessibility. Playback starts at its **first block**. Give every block a unique ID within the conversation and put its choices in display order. Keep at least one reachable choice available in each block.

| Choice attribute | Effect |
| --- | --- |
| `ask` | Required. The text the player selects. |
| `next` | Opens the named block in this conversation after the last reply. Omit to stay in the current block. |
| `ends="true"` | Closes the conversation after the last reply. |
| `needs` | Shows the choice only if this global event key exists. |
| `unless` | Hides the choice if this global event key exists. |
| `marks` | Sets one conversation-local mark when the player selects the choice. |
| `needsMarks` | Requires all listed local marks. Separate their names with spaces. |
| `unlessAllMarks` | Hides the choice once all listed conversation-local marks have been set. |
| `starts` | Names a follow-up handled by game code. Lisa’s invitation uses `ends="true" starts="lisa-date"`. A new follow-up needs a matching handler. |
| `id` | Optional unique name for looking up a choice in code. Block navigation uses block IDs. |

A choice can switch blocks without displaying a reply. The hotel receptionist uses `<choice ask="NEVER MIND." next="greeting"/>` to return immediately. Use the exact destination ID. The loader reports unknown block names.

## Global events and local marks

Put `sets="KEY"` on the **line that reveals the information**. The global key is written when that line appears, including during passive dialogue. In the example above, leaving before Lisa mentions the noise keeps the bartender’s question hidden. Other conversations and venues can read the key.

Local marks last for one interactive conversation and carry across its blocks. Lisa’s flower gift sets `LISA_FLOWER`, and a choice sets `LISA_LOVE_TALK`. Her invitation uses `needsMarks="LISA_FLOWER LISA_LOVE_TALK"`, so either order works during the same chat.

## Giving an item to a character

Place `<gifts>` directly inside `<interactive>`. Its rules apply across all blocks. The game offers **GIVE** when the interaction supplies the player’s inventory.

```xml
<gifts>
  <gift item="flower" accept="true" marks="LISA_FLOWER">
    <line>THIS IS BEAUTIFUL!</line>
  </gift>
  <gift item="ticket">
    <line>THANK YOU, BUT... I KNOW SOMEONE WHO WOULD APPRECIATE THIS GIFT MORE THAN I DO.</line>
  </gift>
</gifts>
```

Use the inventory item ID. With `accept="true"`, the character takes the selected inventory entry when offered. Omitting it leaves the item with the player. Acceptance removes the whole entry, including its count if it is a stack.

Gift rules support `needs` and `unless` on global keys. The first eligible rule for the exact item wins. If none matches, the game tries `item="any"`, then uses its standard refusal. Put conditional variants before an unconditional rule for the same item. A gift can also set a local `marks` value, and its reply lines can set global keys.

## Giving an item to the player

In an interactive conversation with inventory access, put `gives` on the reply line where the player receives the item. Pair it with `sets` to record collection and prevent another grant.

```xml
<line gives="magic-boot" sets="MAGIC_BOOT_RECEIVED">WELL... YES... BUT...</line>
```

The venue loader currently registers `magic-boot` for these grants. Additional reward items must be registered in code. Passive playback supports `sets` only. Quantity support currently applies to purchases, so a free grant of several tokens would require extending the format.

## Selling a stack of items

Put the refusal under `<insufficientFunds>` once per interactive conversation. On each purchase choice, `buy` names a registered purchase handler, `count` is the number of items, and `pricePence` is the **total** price in pence. Both numbers must be positive safe integers.

```xml
<interactive id="attendant" label="Talk to the arcade desk lady">
  <insufficientFunds>
    <line>SURE. BUT FIRST COME BACK WITH THE MONEY, SIR.</line>
  </insufficientFunds>
  <block id="tokens">
    <choice ask="3 TOKENS" buy="arcade-token" count="3" pricePence="100">
      <line>THANK YOU, SIR!</line>
    </choice>
    <choice ask="BYE!" ends="true">
      <line>SEE YOU LATER!</line>
    </choice>
  </block>
</interactive>
```

The purchase runs when the player confirms the choice. The arcade handler checks the current balance, charges £1 for this bundle, and adds three tokens to the player’s stack. Insufficient funds leave the balance and inventory intact and play the refusal. A choice’s `next` applies after either reply. New purchasable item types need a handler registered with the venue loader.

## Adding a venue or conversation

1. Set the venue’s `hasConversationXml` to `true` in the [venue configuration](neon-city/venue-dialogue.js). The configured venue ID supplies the filename.
2. Create the XML file beside the loader. The shared lifecycle loads and parses it on entry, keeps it available across the venue’s rooms, and releases it on exit. Disabled venues skip the request. To pick up an edit during play, leave and re-enter.
3. Connect each new conversation ID to its speaker or interaction. Existing examples include `talkToVenueCharacter` in [game.js](neon-city/game.js) and the pub introduction and follow-up lookups in [npc-dialogue.js](neon-city/npc-dialogue.js). A venue can also use JavaScript conversations.

If a file fails to load, check the browser console. The [parser](neon-city/conversation-xml.js) reports malformed XML and errors such as duplicate IDs, unknown block destinations, unknown reward or purchase items, and missing purchase refusals.

## Visual editing

Open `/conversation-editor` on the Flask server. To link directly to the punk girl's interactive conversation, use `/conversation-editor?venue=pub&id=punk-pub`. Add `&kind=passive` for her introduction. **New conversation** creates an interactive placeholder in the selected venue. Use its stable ID when wiring the character interaction in game code.

Select a step in the map to edit player choices, conditions, NPC lines and destinations. **Gift responses** edits the venue character's ordered offer rules. In the preview, use **Add item** to give yourself a ticket. Play from the start, offer it, and advance through the responses. Playing again retains the preview inventory and events. **Reset preview** clears them.

Save updates the venue XML on disk. If another editor has saved since you opened the venue, the server rejects the overwrite. Open the editor on localhost to save directly. The API requires authentication for remote writes. Preview purchases simulate the XML price and quantity. Game-specific purchase behavior and follow-up handlers run in the game.
