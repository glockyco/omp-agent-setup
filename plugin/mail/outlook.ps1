# Reads one JSON mail request from standard input and answers with one JSON object. The bridge
# uses classic Outlook through COM. It saves and discards drafts and files mail, but cannot send it.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
# The console's code page would turn umlauts and symbols into bytes that break the JSON.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$BodyLimit = 20000

function Out-Answer($value) { [Console]::Out.Write((ConvertTo-Json $value -Depth 6 -Compress)) }

function Get-Address($entry) {
	if ($null -eq $entry) { return '' }
	try {
		if ($entry.Type -eq 'EX') {
			$user = $entry.GetExchangeUser()
			if ($null -ne $user) { return $user.PrimarySmtpAddress }
		}
		return $entry.Address
	} catch { return '' }
}

function Get-Summary($item, $folder) {
	$sender = $null
	try { $sender = $item.Sender } catch {}
	return [ordered]@{
		id = $item.EntryID
		folder = $folder
		date = $item.ReceivedTime.ToString('s')
		from = $item.SenderName
		fromAddress = Get-Address $sender
		to = $item.To
		cc = $item.CC
		subject = $item.Subject
	}
}

function Get-FolderPath($item) {
	try { return $item.Parent.FolderPath } catch { return '' }
}

# An attachment is inline when the HTML body shows it through its content id, such as a signature logo.
function Get-Attachments($item) {
	if ($item.Attachments.Count -eq 0) { return @() }
	$html = ''
	try { $html = [string]$item.HTMLBody } catch {}
	return @(foreach ($a in $item.Attachments) {
		$cid = ''
		try { $cid = [string]$a.PropertyAccessor.GetProperty('http://schemas.microsoft.com/mapi/proptag/0x3712001F') } catch {}
		$cid = $cid.Trim('<', '>')
		[ordered]@{
			name = $a.FileName
			inline = [bool]($cid -and $html.IndexOf('cid:' + $cid, [StringComparison]::OrdinalIgnoreCase) -ge 0)
			ref = $a.Index
		}
	})
}

function Test-Document($item) {
	foreach ($a in Get-Attachments $item) { if (-not $a.inline) { return $true } }
	return $false
}

function Get-Categories($item) {
	$separator = [Globalization.CultureInfo]::CurrentCulture.TextInfo.ListSeparator
	([string]$item.Categories) -split [regex]::Escape($separator) | ForEach-Object { $_.Trim() } | Where-Object { $_ }
}

function Get-Flag($item) {
	if ($item.FlagStatus -ne 2) { return 'none' }
	$due = $item.TaskDueDate
	if ($due.Year -gt 1900 -and $due.Year -lt 4501) {
		return 'due ' + $due.ToString('yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)
	}
	return 'flagged, no due date'
}

function Get-Mail($item, [switch]$Filing) {
	$summary = Get-Summary $item (Get-FolderPath $item)
	$body = [string]$item.Body
	$summary.truncated = $body.Length -gt $BodyLimit
	if ($summary.truncated) { $body = $body.Substring(0, $BodyLimit) }
	$summary.body = $body
	$summary.attachments = Get-Attachments $item
	if ($Filing) {
		$summary.categories = @(Get-Categories $item)
		$summary.flag = Get-Flag $item
		try {
			$summary.internetId = [string]$item.PropertyAccessor.GetProperty('http://schemas.microsoft.com/mapi/proptag/0x1035001F')
		} catch {
			# Some Outlook items have no Internet message id.
		}
	}
	return $summary
}

function Save-Attachments($session, $r) {
	$item = $session.GetItemFromID($r.id)
	foreach ($entry in @($r.items)) { $item.Attachments.Item([int]$entry.ref).SaveAsFile([string]$entry.path) }
	return [ordered]@{ saved = @($r.items).Count }
}

function Get-MailFolders($folder) {
	# Sync Issues holds Outlook's own sync logs, not mail.
	if ($folder.Name -eq 'Sync Issues') { return }
	if ($folder.DefaultItemType -eq 0) { $folder }
	foreach ($child in $folder.Folders) { Get-MailFolders $child }
}

function Quote($text) { return ([string]$text).Replace("'", "''").Replace('%', '') }

function Find-Mail($session, $r) {
	$clauses = @()
	foreach ($word in @(([string]$r.text) -split '\s+' | Where-Object { $_ })) {
		$w = Quote $word
		$clauses += "(""urn:schemas:httpmail:subject"" LIKE '%$w%' OR ""urn:schemas:httpmail:textdescription"" LIKE '%$w%')"
	}
	if ($r.from) {
		$f = Quote $r.from
		$clauses += "(""urn:schemas:httpmail:fromname"" LIKE '%$f%' OR ""urn:schemas:httpmail:fromemail"" LIKE '%$f%')"
	}
	if ($r.to) {
		$t = Quote $r.to
		$clauses += "(""urn:schemas:httpmail:displayto"" LIKE '%$t%' OR ""urn:schemas:httpmail:displaycc"" LIKE '%$t%')"
	}
	if ($r.attachments) { $clauses += '"urn:schemas:httpmail:hasattachment" = 1' }
	$want = ([string]$r.folder).Replace('/', '\').Trim('\')
	$dates = @()
	# Outlook compares dates in its own short date and time format.
	if ($r.since) { $dates += "[ReceivedTime] >= '" + ([datetime]$r.since).ToString('g') + "'" }
	if ($r.until) { $dates += "[ReceivedTime] < '" + ([datetime]$r.until).ToString('g') + "'" }
	$limit = if ($r.limit) { [int]$r.limit } else { 20 }
	$found = New-Object System.Collections.Generic.List[object]
	foreach ($folder in Get-MailFolders $session.DefaultStore.GetRootFolder()) {
		if ($want -and $folder.FolderPath.IndexOf($want, [StringComparison]::OrdinalIgnoreCase) -lt 0) { continue }
		$items = $folder.Items
		if ($clauses.Count -gt 0) { $items = $items.Restrict('@SQL=' + ($clauses -join ' AND ')) }
		if ($dates.Count -gt 0) { $items = $items.Restrict($dates -join ' AND ') }
		if ($items.Count -eq 0) { continue }
		$items.Sort('[ReceivedTime]', $true)
		$n = 0
		foreach ($item in $items) {
			if ($n -ge $limit) { break }
			if ($item.Class -ne 43) { continue }
			# Exchange also counts inline images as attachments.
			if ($r.attachments -and -not (Test-Document $item)) { continue }
			$found.Add((Get-Summary $item $folder.FolderPath))
			$n++
		}
	}
	return @($found | Sort-Object { $_.date } -Descending | Select-Object -First $limit)
}

function Get-Thread($session, $id) {
	$item = $session.GetItemFromID($id)
	$ids = @()
	try {
		$table = $item.GetConversation().GetTable()
		while (-not $table.EndOfTable) { $ids += $table.GetNextRow().Item('EntryID') }
	} catch {
		$ids = @($id)
	}
	$mails = foreach ($entry in $ids) {
		$m = $session.GetItemFromID($entry)
		if ($m.Class -eq 43) { Get-Mail $m }
	}
	return @($mails | Sort-Object { $_.date })
}

function Html($text) {
	return [Net.WebUtility]::HtmlEncode([string]$text).Replace("`r`n", '<br>').Replace("`n", '<br>')
}

# Only an unsent mail in the default Drafts folder counts as a draft, so sent and received mail
# stay out of reach of replacing and discarding.
function Get-Draft($session, $id, $action) {
	$item = $session.GetItemFromID($id)
	$drafts = $session.GetDefaultFolder(16)
	if ($item.Class -ne 43 -or $item.Sent -or -not $session.CompareEntryIDs($item.Parent.EntryID, $drafts.EntryID)) {
		throw "only drafts can be $action, and this mail is not an unsent mail in Drafts. Nothing was $action."
	}
	return $item
}

function New-Draft($session, $r) {
	$earlier = if ($r.replaces) { Get-Draft $session $r.replaces 'replaced' } else { $null }
	if ($r.replyTo) {
		$original = $session.GetItemFromID($r.replyTo)
		$draft = if ($r.replyAll) { $original.ReplyAll() } else { $original.Reply() }
		$draft.HTMLBody = '<div>' + (Html $r.body) + '</div>' + $draft.HTMLBody
	} elseif ($r.forward) {
		# Forward keeps the original's attachments and inline images.
		$draft = $session.GetItemFromID($r.forward).Forward()
		$draft.HTMLBody = '<div>' + (Html $r.body) + '</div>' + $draft.HTMLBody
	} else {
		$draft = $session.Application.CreateItem(0)
		$draft.Subject = [string]$r.subject
		$draft.HTMLBody = '<div>' + (Html $r.body) + '</div>'
	}
	if ($r.to) { $draft.To = [string]$r.to }
	if ($r.cc) { $draft.CC = [string]$r.cc }
	if ($r.subject -and ($r.replyTo -or $r.forward)) { $draft.Subject = [string]$r.subject }
	foreach ($path in @($r.attachments | Where-Object { $_ })) { [void]$draft.Attachments.Add([string]$path) }
	$draft.Save()
	$saved = [ordered]@{
		id = $draft.EntryID; subject = $draft.Subject; to = $draft.To; cc = $draft.CC; folder = 'Drafts'
		attachments = @(foreach ($a in $draft.Attachments) { $a.FileName })
	}
	# The new draft is saved first, so a failed move leaves two drafts and never none.
	if ($null -ne $earlier) {
		try { $earlier.Delete(); $saved.replaced = $true } catch { $saved.replaceError = $_.Exception.Message }
	}
	return $saved
}

function Remove-Draft($session, $id) {
	$draft = Get-Draft $session $id 'discarded'
	$subject = $draft.Subject
	# Delete moves a mail outside Deleted Items to Deleted Items, where Outlook can restore it.
	$draft.Delete()
	return [ordered]@{ subject = $subject }
}

# Resolve the folder before changing categories or the flag. Save both before the move changes the EntryID.
function Move-Mail($session, $r) {
	$item = $session.GetItemFromID($r.id)
	$drafts = $session.GetDefaultFolder(16)
	if (($item.Class -eq 43 -and -not $item.Sent) -or $session.CompareEntryIDs($item.Parent.EntryID, $drafts.EntryID)) {
		throw 'only SCCH mail outside Drafts can be filed, so nothing was changed'
	}
	$target = $null
	if ($null -ne $r.folder) {
		$target = $session.GetDefaultFolder(6)
		$path = $target.Name
		foreach ($part in @($r.folder)) {
			$next = $null
			foreach ($child in $target.Folders) { if ($child.Name -ieq [string]$part) { $next = $child; break } }
			if ($null -eq $next) { throw "the folder $path has no subfolder $part, so nothing was changed" }
			$target = $next
			$path = "$path\$($target.Name)"
		}
	}
	$current = @(Get-Categories $item)
	# -notcontains compares without regard to case, as Outlook does.
	$kept = @($current | Where-Object { @($r.remove) -notcontains $_ })
	foreach ($name in @($r.add | Where-Object { $_ })) { if ($kept -notcontains $name) { $kept += [string]$name } }
	$categoriesChanged = ($kept -join "`n") -cne ($current -join "`n")
	if ($categoriesChanged) {
		$separator = [Globalization.CultureInfo]::CurrentCulture.TextInfo.ListSeparator
		$item.Categories = $kept -join "$separator "
	}
	if ($r.due) {
		$due = [datetime]::ParseExact($r.due, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)
		[void]$item.MarkAsTask(4) # olMarkNoDate, then set the custom dates.
		$item.TaskStartDate = $due
		$item.TaskDueDate = $due
	} elseif ($r.unflag) {
		[void]$item.ClearTaskFlag()
	}
	if ($categoriesChanged -or $r.due -or $r.unflag) { $item.Save() }
	$flag = Get-Flag $item
	if ($null -ne $target -and -not $session.CompareEntryIDs($item.Parent.EntryID, $target.EntryID)) {
		try { $item = $item.Move($target) } catch {
			$categories = if ($kept.Count) { $kept -join ', ' } else { 'none' }
			throw "categories: $categories`nflag: $flag`nthe mail was not moved: $($_.Exception.Message)"
		}
	}
	return [ordered]@{
		id = $item.EntryID; subject = $item.Subject; categories = $kept
		flag = $flag
		folder = (Get-FolderPath $item) -replace '^\\\\[^\\]+\\', ''
	}
}

try {
	$r = [Console]::In.ReadToEnd() | ConvertFrom-Json
	$session = (New-Object -ComObject Outlook.Application).GetNamespace('MAPI')
	$result = switch ($r.op) {
		'search' { , (Find-Mail $session $r) }
		'read' { Get-Mail ($session.GetItemFromID($r.id)) -Filing }
		'thread' { , (Get-Thread $session $r.id) }
		'draft' { New-Draft $session $r }
		'save' { Save-Attachments $session $r }
		'discard' { Remove-Draft $session $r.id }
		'file' { Move-Mail $session $r }
		default { throw "unknown operation: $($r.op)" }
	}
	Out-Answer @{ result = $result }
} catch {
	Out-Answer @{ error = $_.Exception.Message }
}
