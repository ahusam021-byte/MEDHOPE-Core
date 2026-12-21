CREATE TRIGGER no_edit BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'append only'); END;
CREATE TRIGGER frozen BEFORE UPDATE ON submissions BEGIN SELECT RAISE(ABORT,'frozen'); END;
CREATE TRIGGER keep_submission BEFORE DELETE ON submissions BEGIN SELECT RAISE(ABORT,'frozen'); END;
CREATE TRIGGER case_flow BEFORE UPDATE ON cases WHEN
 NEW.person<>OLD.person OR NEW.id<>OLD.id OR NEW.version<>OLD.version+1 OR
 OLD.state='withdrawn' OR (OLD.state='submitted' AND (NEW.state<>'withdrawn'
 OR NEW.term<>OLD.term OR NEW.reason<>OLD.reason OR NEW.scope<>OLD.scope))
 BEGIN SELECT RAISE(ABORT,'invalid transition'); END;
CREATE TRIGGER lock_profile BEFORE UPDATE ON profiles WHEN
 EXISTS(SELECT 1 FROM cases WHERE person=OLD.person AND state<>'draft')
 BEGIN SELECT RAISE(ABORT,'locked profile'); END;
CREATE TRIGGER lock_founder BEFORE UPDATE OF founder,role ON users WHEN
 NEW.founder<>OLD.founder OR NEW.role<>OLD.role BEGIN SELECT RAISE(ABORT,'fixed role'); END;
